import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  preview: {
    proxy: { "/api": { target: "http://127.0.0.1:5173", changeOrigin: true } },
  },
  plugins: [react()],
  server: {
    proxy: { "/api": { target: "http://127.0.0.1:5173", changeOrigin: true } },
  },
});
