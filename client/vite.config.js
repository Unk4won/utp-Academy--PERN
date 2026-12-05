import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const PUERTO_API = 3000;

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": `http://localhost:${PUERTO_API}` } },
  build: { outDir: "dist" },
});
