/** Offset for the fixed navbar when scrolling to a section. */
export const NAV_OFFSET = 72;

export const NAVIGATE_EVENT = "pkm:navigate";

export interface NavigateDetail {
  id: string;
  /** seconds */
  duration: number;
}

export function dispatchNavigate(detail: NavigateDetail): void {
  window.dispatchEvent(new CustomEvent<NavigateDetail>(NAVIGATE_EVENT, { detail }));
}

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Elements the custom cursor treats as interactive. */
export const INTERACTIVE_SELECTOR =
  'a[href], button, [role="button"], input, textarea, select, summary, label[for], [data-cursor]';
