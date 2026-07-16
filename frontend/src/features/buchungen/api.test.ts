import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/client", () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

import { apiClient } from "@/api/client"
import { createBooking, type NeueBuchung } from "./api"

afterEach(() => {
  vi.mocked(apiClient.post).mockReset()
})

const neueBuchung: NeueBuchung = {
  raumId: "koeln-rheinblick",
  datum: "2026-07-18",
  von: "09:00",
  bis: "10:30",
  meetingtitel: "Team-Sync",
}

describe("createBooking", () => {
  it("legt die Buchung über POST /bookings am Client an", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ id: "b1", ...neueBuchung })

    const buchung = await createBooking(neueBuchung)

    expect(apiClient.post).toHaveBeenCalledWith("/bookings", neueBuchung)
    expect(buchung.id).toBe("b1")
  })
})
