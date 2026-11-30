export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Conservative check for devices that should get lighter effects. */
export function detectLowPower(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as NavigatorHints;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const saveData = nav.connection?.saveData === true;
  return saveData || cores <= 4 || memory <= 2;
}
