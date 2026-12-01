import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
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
