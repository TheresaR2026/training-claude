/**
 * Zentraler HTTP-Client für den Booking Service.
 *
 * Kapselt Basis-URL, Header und einheitliches Fehler-Handling. Feature-APIs
 * (`features/<f>/api.ts`) rufen ausschließlich diese Funktionen auf – niemals
 * `fetch` direkt (siehe .claude/rules/frontend/api-dtos.md).
 */

// Basis-URL der API. Ist VITE_API_BASE_URL gesetzt (z. B. auf die öffentliche
// Backend-Codespace-URL), ruft das Frontend das Backend direkt auf. Sonst wird
// relativ `/api` genutzt – im Dev-Betrieb leitet der Vite-Proxy das an den
// Booking Service (localhost:8080) weiter. `||` fängt auch einen leeren Wert ab.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api"

/** Fehler einer API-Antwort mit HTTP-Status. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = "ApiError"
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Accept: "application/json, text/plain, */*",
      ...init?.headers,
    },
    ...init,
  })

  if (!response.ok) {
    // Zentrale Error-Responses des Backends auf einen JS-Fehler mappen.
    let message = `HTTP ${response.status}`
    try {
      const body = await response.json()
      if (body?.message) message = body.message
    } catch {
      // Keine JSON-Fehlerantwort – Standardmeldung behalten.
    }
    throw new ApiError(response.status, message)
  }

  // Antwort kann JSON oder reiner Text sein (z. B. der Hello-Endpunkt).
  const contentType = response.headers.get("content-type") ?? ""
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text()
  return body as T
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
}
