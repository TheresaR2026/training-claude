/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Basis-URL des Booking Service. Standard: "/api" (via Vite-Proxy). */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
