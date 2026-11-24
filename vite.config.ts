import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Puerto fijo en local: no ceder a otro si está ocupado.
    port: 5190,
    strictPort: true,
  },
  resolve: {
    alias: [{ find: "@", replacement: resolve(__dirname, "src") }],
    // Una sola copia de React, Emotion y MUI para la app y para 2026-40-ui-react-siamp
    // (que los declara como peerDependencies): con dos copias se rompen los hooks
    // y el tema de MUI.
    dedupe: ["react", "react-dom", "@mui/material", "@mui/icons-material", "@emotion/react", "@emotion/styled"],
  },
});
