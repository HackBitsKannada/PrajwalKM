import { useEffect, useState } from "react";
import { useSmoothScroll } from "../motion/SmoothScroll";
import Icon from "./Icon";

/** Floating button that appears after scrolling down. Uses smooth scroll when available. */
export default function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 800);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => scrollTo(0, { duration: 1.6 })}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed right-4 z-40 grid h-12 w-12 touch-manipulation place-items-center rounded-full border border-neon-purple/50 bg-deep/90 text-neon-purple shadow-glow-purple transition-[opacity,transform] duration-300 hover:text-ink sm:right-6 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)" }}
    >
      <Icon name="arrow-up" />
    </button>
  );
}
