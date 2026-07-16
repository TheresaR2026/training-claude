import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiClient } from "./client"

// Der Client liest die Basis-URL beim Import aus `import.meta.env`. In den Tests
// ist VITE_API_BASE_URL nicht gesetzt, daher gilt der Default `/api` – genau der
// Fall des Dev-Betriebs über den Vite-Proxy.
const BASE_URL = "/api"

/** Stellt eine echte Response bereit, damit `.json()`/`.text()` real greifen. */
function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  })
}

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

describe("apiClient.get", () => {
  it("ruft die Basis-URL mit vorangestelltem Pfad und Accept-Header auf", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "r1" }))

    const daten = await apiClient.get<{ id: string }>("/rooms")

    expect(daten).toEqual({ id: "r1" })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(`${BASE_URL}/rooms`)
    expect((init?.headers as Record<string, string>).Accept).toContain("application/json")
  })

  it("gibt reinen Text zurück, wenn die Antwort kein JSON ist (z. B. Hello-Endpunkt)", async () => {
    fetchMock.mockResolvedValue(
      new Response("Hallo Calvin", {
        status: 200,
        headers: { "content-type": "text/plain" },
      }),
    )

    const text = await apiClient.get<string>("/hello")

    expect(text).toBe("Hallo Calvin")
  })

  it("behandelt eine Antwort ohne content-type als Text", async () => {
    fetchMock.mockResolvedValue(new Response("ok", { status: 200 }))

    await expect(apiClient.get<string>("/ping")).resolves.toBe("ok")
  })
})

describe("apiClient.post", () => {
  it("sendet Methode, Content-Type und den serialisierten Body", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "b1" }))

    const daten = await apiClient.post<{ id: string }>("/bookings", { raumId: "r1" })

    expect(daten).toEqual({ id: "b1" })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(`${BASE_URL}/bookings`)
    expect(init?.method).toBe("POST")
    expect((init?.headers as Record<string, string>)["Content-Type"]).toBe("application/json")
    expect(init?.body).toBe(JSON.stringify({ raumId: "r1" }))
  })
})

describe("Fehler-Handling", () => {
  it("mappt eine Fehlerantwort mit message-Feld auf einen ApiError", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Zeitraum ist belegt" }, 409))

    const fehler = await apiClient.post("/bookings", {}).catch((e) => e)

    expect(fehler).toBeInstanceOf(ApiError)
    expect(fehler).toBeInstanceOf(Error)
    expect(fehler.name).toBe("ApiError")
    expect(fehler.status).toBe(409)
    expect(fehler.message).toBe("Zeitraum ist belegt")
  })

  it("fällt auf `HTTP <status>` zurück, wenn die Fehlerantwort kein message-Feld hat", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: "CONFLICT" }, 409))

    const fehler = await apiClient.get("/rooms").catch((e) => e)

    expect(fehler).toBeInstanceOf(ApiError)
    expect(fehler.status).toBe(409)
    expect(fehler.message).toBe("HTTP 409")
  })

  it("fällt auf `HTTP <status>` zurück, wenn die Fehlerantwort kein gültiges JSON ist", async () => {
    fetchMock.mockResolvedValue(new Response("Interner Fehler", { status: 500 }))

    const fehler = await apiClient.get("/rooms").catch((e) => e)

    expect(fehler).toBeInstanceOf(ApiError)
    expect(fehler.status).toBe(500)
    expect(fehler.message).toBe("HTTP 500")
  })
})
