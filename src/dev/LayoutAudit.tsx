import { useCallback, useEffect, useState } from "react";
import { LAB_SOURCE, type AuditIssue, type AuditReport, type AuditSeverity } from "./auditTypes";

const INTERACTIVE = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"]';
const SKIP = "[data-audit-ignore], [aria-hidden='true']";

function describe(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : "";
  const classes =
    typeof el.className === "string"
      ? el.className
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((name) => `.${name}`)
          .join("")
      : "";
  const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 28);
  return `${tag}${id}${classes}${text ? ` "${text}"` : ""}`;
}

function clipAncestor(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    if (getComputedStyle(node).overflowX !== "visible") return node;
    node = node.parentElement;
  }
  return null;
}

function scan(): AuditReport {
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight;
  const issues: AuditIssue[] = [];
  const seen = new Set<string>();

  const add = (severity: AuditSeverity, message: string) => {
    if (seen.has(message) || issues.length >= 40) return;
    seen.add(message);
    issues.push({ severity, message });
  };
  const base = { source: "pkm-audit" as const, viewportWidth, viewportHeight, scannedAt: Date.now() };

  if (document.querySelector('[role="dialog"]')) {
    return { ...base, issues, note: "The intro is showing. Enter the site (or Skip it), then re-scan." };
  }

  const root = document.documentElement;
  if (root.scrollWidth > viewportWidth + 1) {
    add("error", `Page scrolls sideways: content is ${root.scrollWidth}px wide in a ${viewportWidth}px viewport.`);
  }

  document.body.querySelectorAll<HTMLElement>("*").forEach((el) => {
    if (el.closest(SKIP)) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 1 && rect.height <= 1) return;

    const clip = clipAncestor(el);
    if (!clip && (rect.right > viewportWidth + 1 || rect.left < -1)) {
      add(
        "error",
        `${describe(el)} sticks out of the viewport (${Math.round(rect.left)} to ${Math.round(rect.right)}px).`,
      );
      return;
    }
    if (clip) {
      const clipRect = clip.getBoundingClientRect();
      if (rect.right > clipRect.right + 1.5 || rect.left < clipRect.left - 1.5) {
        add("warn", `${describe(el)} is cut off by ${describe(clip)}.`);
      }
    }
  });

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (coarse) {
    document.querySelectorAll<HTMLElement>(INTERACTIVE).forEach((el) => {
      if (el.closest(SKIP)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || Number(style.opacity) === 0) return;
      if (el.tagName === "A" && style.display === "inline") return;
      if (rect.width < 44 || rect.height < 44) {
        add(
          "warn",
          `${describe(el)} is ${Math.round(rect.width)}×${Math.round(rect.height)}px (touch targets should be at least 44px).`,
        );
      }
    });
  }

  return { ...base, issues, note: coarse ? null : "Tap-target sizes are only checked on touch devices." };
}

/** Layout audit. Enabled with ?audit=1. Inside the Viewport Lab it reports to the lab instead of showing a panel. */
export default function LayoutAudit() {
  const [report, setReport] = useState<AuditReport | null>(null);
  const [closed, setClosed] = useState(false);
  const embedded = window.parent !== window;

  const run = useCallback(() => {
    const next = scan();
    setReport(next);
    if (window.parent !== window) window.parent.postMessage(next, window.location.origin);
  }, []);

  useEffect(() => {
    const timers = [window.setTimeout(run, 1500), window.setTimeout(run, 5000)];
    let resizeTimer = 0;

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(run, 400);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { source?: string; type?: string } | null;
      if (data?.source === LAB_SOURCE && data.type === "scan") run();
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("message", onMessage);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("message", onMessage);
    };
  }, [run]);

  if (embedded || closed) return null;

  return (
    <div
      data-audit-ignore
      className="fixed inset-x-3 bottom-3 z-[300] max-h-[45vh] overflow-y-auto rounded-xl border border-white/20 bg-black/90 p-3 text-xs text-ink sm:left-auto sm:max-w-md"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono">
          Layout audit {report ? `${report.viewportWidth}×${report.viewportHeight}` : "(scanning…)"}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={run} className="rounded border border-white/20 px-2 py-1">
            Re-scan
          </button>
          <button type="button" onClick={() => setClosed(true)} className="rounded border border-white/20 px-2 py-1">
            Close
          </button>
        </div>
      </div>
      {report?.note && <p className="mt-2 text-neon-blue">{report.note}</p>}
      {report && report.issues.length === 0 && !report.note && (
        <p className="mt-2 text-neon-green">No overflow or clipping found at this size.</p>
      )}
      <ul className="mt-2 space-y-1">
        {report?.issues.map((issue) => (
          <li key={issue.message} className={issue.severity === "error" ? "text-rose-300" : "text-amber-300"}>
            {issue.severity === "error" ? "✖" : "⚠"} {issue.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
