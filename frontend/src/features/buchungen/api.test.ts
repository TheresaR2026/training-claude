import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/client", () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

import { apiClient } from "@/api/client"
import { createBooking, getBookings, type NeueBuchung } from "./api"

afterEach(() => {
  vi.mocked(apiClient.post).mockReset()
  vi.mocked(apiClient.get).mockReset()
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

describe("getBookings", () => {
  it("lädt die Buchungen über GET /bookings am Client", async () => {
    const buchungen = [{ id: "b1", ...neueBuchung }]
    vi.mocked(apiClient.get).mockResolvedValue(buchungen)

    const ergebnis = await getBookings()

    expect(apiClient.get).toHaveBeenCalledWith("/bookings")
    expect(ergebnis).toEqual(buchungen)
  })
})
