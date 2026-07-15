import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.ts",
  },
  server: {
    host: "0.0.0.0",
    // Zugriff über die GitHub-Codespaces-Weiterleitung erlauben. Der führende
    // Punkt erlaubt die Domain und alle Subdomains (jeder Codespace-Name).
    allowedHosts: [".app.github.dev"],
    // Leitet API-Aufrufe im Dev-Betrieb an den Booking Service weiter,
    // sodass das Frontend same-origin `/api/...` aufrufen kann (kein CORS).
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
