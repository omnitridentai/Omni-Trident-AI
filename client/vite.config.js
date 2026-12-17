import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  base: mode === "github-pages" ? "/Omni-Trident-AI/" : "/",
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Embedded previews may not support the refresh runtime or HMR websocket.
    // Keep fast refresh for normal browsers; use dev:embedded for that preview.
    hmr: mode !== "embedded",
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
}));
