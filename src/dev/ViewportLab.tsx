import { useEffect, useRef, useState } from "react";
import { LAB_SOURCE, type AuditReport } from "./auditTypes";

interface Preset {
  id: string;
  width: number;
  height: number;
}

const PRESETS: readonly Preset[] = [
  { id: "320", width: 320, height: 568 },
  { id: "360", width: 360, height: 740 },
  { id: "375", width: 375, height: 812 },
  { id: "390", width: 390, height: 844 },
  { id: "430", width: 430, height: 932 },
  { id: "768", width: 768, height: 1024 },
  { id: "1024", width: 1024, height: 768 },
  { id: "1366", width: 1366, height: 768 },
  { id: "1920", width: 1920, height: 1080 },
];

const BUTTON = "min-h-[40px] rounded-lg border px-3 text-sm";

/** Dev tool (?lab=1): renders the real site in a frame of each test size, scaled to fit your screen. */
export default function ViewportLab() {
  const [presetId, setPresetId] = useState<string>("360");
  const [landscape, setLandscape] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [area, setArea] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onResize = () => setArea({ w: window.innerWidth, h: window.innerHeight });
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as Partial<AuditReport> | null;
      if (data && data.source === "pkm-audit") setReport(data as AuditReport);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  const preset = PRESETS.find((item) => item.id === presetId) ?? PRESETS[0];
  const canRotate = preset.width < 1000;
  const width = landscape && canRotate ? preset.height : preset.width;
  const height = landscape && canRotate ? preset.width : preset.height;
  const scale = Math.min(1, Math.max(160, area.w - 24) / width, Math.max(240, area.h - 260) / height);
  const src = `${window.location.pathname}?audit=1&intro=0`;

  const choose = (id: string) => {
    setPresetId(id);
    setReport(null);
  };
  const rescan = () => {
    frameRef.current?.contentWindow?.postMessage({ source: LAB_SOURCE, type: "scan" }, window.location.origin);
  };

  return (
    <div className="min-h-screen bg-void p-3 text-ink">
      <p className="font-display text-xl font-bold">Viewport Lab</p>
      <p className="mt-1 text-xs text-mist">
        The real site, rendered at each test size. Each size is a true viewport, so the layout reacts exactly as on that
        device.
      </p>

      <div role="group" aria-label="Viewport size" className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => choose(item.id)}
            aria-pressed={item.id === presetId}
            className={`${BUTTON} ${
              item.id === presetId ? "border-neon-blue bg-neon-blue/10" : "border-white/20 text-mist"
            }`}
          >
            {item.id}px
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!canRotate}
          onClick={() => {
            setLandscape((value) => !value);
            setReport(null);
          }}
          aria-pressed={landscape && canRotate}
          className={`${BUTTON} border-white/20 disabled:opacity-40`}
        >
          Rotate (landscape)
        </button>
        <button type="button" onClick={rescan} className={`${BUTTON} border-white/20`}>
          Re-scan
        </button>
        <button
          type="button"
          onClick={() => {
            setReport(null);
            setReloadKey((value) => value + 1);
          }}
          className={`${BUTTON} border-white/20`}
        >
          Reload
        </button>
        <a href={window.location.pathname} className={`${BUTTON} inline-flex items-center border-white/20`}>
          Exit lab
        </a>
      </div>

      <p className="mt-3 font-mono text-xs text-mist">
        {width}×{height} shown at {Math.round(scale * 100)}%
      </p>

      <div
        className="mt-2 overflow-hidden rounded-lg border border-white/20 bg-deep"
        style={{ width: width * scale, height: height * scale }}
      >
        <iframe
          key={`${presetId}-${landscape}-${reloadKey}`}
          ref={frameRef}
          title={`Site preview at ${width} by ${height} pixels`}
          src={src}
          style={{
            width,
            height,
            border: 0,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      </div>

      <div role="status" className="mt-4 text-sm">
        {!report && <p className="text-mist">Scanning… (the first result appears after about 2 seconds)</p>}
        {report && (
          <>
            <p className={report.issues.length === 0 ? "text-neon-green" : "text-rose-300"}>
              {report.viewportWidth}px wide:{" "}
              {report.issues.length === 0
                ? "no overflow or clipping found"
                : `${report.issues.length} issue${report.issues.length === 1 ? "" : "s"} found`}
            </p>
            {report.note && <p className="mt-1 text-neon-blue">{report.note}</p>}
            <ul className="mt-2 space-y-1 text-xs">
              {report.issues.map((issue) => (
                <li key={issue.message} className={issue.severity === "error" ? "text-rose-300" : "text-amber-300"}>
                  {issue.severity === "error" ? "✖" : "⚠"} {issue.message}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
