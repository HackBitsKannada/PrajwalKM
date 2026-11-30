export function isWebGLAvailable(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("webgl") === "off") return false;
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    // Release the probe context right away (Android limits active contexts).
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
