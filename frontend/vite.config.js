import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/metrics": "http://localhost:4000",
      "/developer": "http://localhost:4000",
      "/manager": "http://localhost:4000",
      "/health": "http://localhost:4000"
    }
  }
});
