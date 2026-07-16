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
    coverage: {
      provider: "v8",
      // `include` zählt (seit Vitest 4, ohne das entfernte `all`) auch ungetestete
      // Dateien mit, damit die Quote nicht durch uncovered Code geschönt wird.
      include: ["src/**"],
      // Nicht sinnvoll testbarer bzw. querschnittlicher Code: generierte/rein
      // deklarative Dateien, der Vite-Einstieg, die Testinfrastruktur und die
      // eingekauften ShadCN-Primitive.
      exclude: [
        "src/**/*.test.*",
        "src/components/ui/**",
        "src/vite-env.d.ts",
        "src/main.tsx",
        "src/setupTests.ts",
      ],
      reporter: ["text", "html"],
      // Mindestcoverage; unterschreitet der Testlauf einen Wert, schlägt er fehl.
      thresholds: {
        lines: 60,
        branches: 60,
        functions: 60,
        statements: 60,
      },
    },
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
