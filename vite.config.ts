import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // The Three.js chunk is large on purpose; it is lazy-loaded only for the 3D hero.
    chunkSizeWarningLimit: 1000,
  },
});
