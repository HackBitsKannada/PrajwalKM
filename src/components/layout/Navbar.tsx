import { useEffect, useRef, useState } from "react";
import { navItems } from "../../config/profile";
import { useActiveSection } from "../../hooks/useActiveSection";
import Icon from "../ui/Icon";

const SECTION_IDS: readonly string[] = ["home", ...navItems.map((item) => item.id)];
const DESKTOP_QUERY = "(min-width: 1024px)";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Open menu: Escape closes it (and returns focus), and the page behind it doesn't scroll.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Rotating or resizing to desktop width closes the mobile menu.
  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const linkClass = (id: string) =>
    `rounded-full px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.16em] transition-colors duration-200 hover:text-ink ${
      active === id ? "text-neon-blue" : "text-mist"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        scrolled || open ? "border-white/10 bg-void/85 backdrop-blur-md" : "border-transparent"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-void focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <nav aria-label="Primary" className="container-page flex h-16 items-center justify-between">
        <a href="#home" className="font-display text-sm font-bold tracking-[0.3em] text-ink">
          PRAJWAL <span className="text-gradient-neon">KM</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={linkClass(item.id)}
                aria-current={active === item.id ? "location" : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid h-11 w-11 touch-manipulation place-items-center rounded-full border border-white/15 text-ink lg:hidden"
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </nav>

      {/* Tap outside to close */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[-1] bg-void/70 lg:hidden"
        />
      )}

      <div
        id="mobile-menu"
        hidden={!open}
        className="overflow-y-auto overscroll-contain border-t border-white/10 bg-void/95 lg:hidden"
        style={{ maxHeight: "calc(100dvh - 4rem - env(safe-area-inset-top, 0px))" }}
      >
        <nav aria-label="Mobile primary">
          <ul className="container-page grid gap-1 py-3">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === item.id ? "location" : undefined}
                  className={`flex min-h-[44px] items-center ${linkClass(item.id)}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
