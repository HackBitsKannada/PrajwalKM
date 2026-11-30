const STORAGE_KEY = "prajwalkm:intro-seen:v1";

// Fallback for browsers where storage is blocked (private mode, strict settings).
let seenInMemory = false;

export function hasSeenIntro(): boolean {
  try {
    if (window.localStorage.getItem(STORAGE_KEY) === "1") return true;
  } catch {
    /* storage unavailable, use the in-memory flag */
  }
  return seenInMemory;
}

export function markIntroSeen(): void {
  seenInMemory = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* storage unavailable, the in-memory flag still prevents replays this visit */
  }
}

/**
 * First visit: show the intro.
 * ?intro=1 forces it (testing), ?intro=0 skips it (used by the Viewport Lab).
 */
export function shouldShowIntro(): boolean {
  try {
    const flag = new URLSearchParams(window.location.search).get("intro");
    if (flag === "0") return false;
    if (flag === "1") return true;
  } catch {
    /* ignore */
  }
  return !hasSeenIntro();
}
