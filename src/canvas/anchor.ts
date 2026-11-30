/** Where the hero reserves room for the 3D core, in CSS pixels relative to the hero section. */
export interface HeroAnchor {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

// Uses offset* (layout) values, not getBoundingClientRect, so scroll transforms don't skew it.
function offsetWithin(el: HTMLElement, ancestor: HTMLElement): { left: number; top: number } {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { left, top };
}

export function measureAnchor(zone: HTMLElement, section: HTMLElement): HeroAnchor {
  const { left, top } = offsetWithin(zone, section);
  const w = zone.offsetWidth;
  const h = zone.offsetHeight;
  return { cx: left + w / 2, cy: top + h / 2, w, h };
}

export function sameAnchor(a: HeroAnchor, b: HeroAnchor): boolean {
  return (
    Math.abs(a.cx - b.cx) < 1 && Math.abs(a.cy - b.cy) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1
  );
}
