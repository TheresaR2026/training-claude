import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/client", () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

import { apiClient } from "@/api/client"
import { getHello } from "./api"

afterEach(() => {
  vi.mocked(apiClient.get).mockReset()
})

describe("getHello", () => {
  it("ruft den Verbindungstest-Endpunkt GET /hello über den Client auf", async () => {
    vi.mocked(apiClient.get).mockResolvedValue("Hallo Calvin")

    const antwort = await getHello()

    expect(apiClient.get).toHaveBeenCalledWith("/hello")
    expect(antwort).toBe("Hallo Calvin")
  })
})
