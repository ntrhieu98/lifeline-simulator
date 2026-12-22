import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

// GitHub Pages serves the repo under /lifeline-simulator/; VITE_BASE lets CI
// set that without hard-coding it for local preview (base "/").
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, ".", "").VITE_BASE ?? "/",
  plugins: [react(), tailwindcss()],
  // Keep in sync with "paths" in tsconfig.json.
  resolve: { alias: { "@": "/src" } },
  // Game data files Vite does not know by default; they are fetched by URL.
  assetsInclude: ["**/*.geo", "**/*.data"],
  build: {
    // The game is asset-heavy by design; keep chunks readable in CI logs.
    chunkSizeWarningLimit: 4096,
  },
}));
