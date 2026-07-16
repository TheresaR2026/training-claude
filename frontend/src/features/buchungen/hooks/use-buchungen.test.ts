import { afterEach, describe, expect, it, vi } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"

vi.mock("@/features/buchungen/api", () => ({
  getBookings: vi.fn(),
}))

import { getBookings } from "@/features/buchungen/api"
import { useBuchungen } from "./use-buchungen"
import type { Buchung } from "@/lib/mock-data"

const buchungen: Buchung[] = [
  {
    id: "b1",
    raumId: "koeln-rheinblick",
    datum: "2026-07-18",
    von: "09:00",
    bis: "10:30",
    meetingtitel: "Team-Sync",
  },
]

afterEach(() => {
  vi.mocked(getBookings).mockReset()
})

describe("useBuchungen", () => {
  it("lädt die Buchungen und liefert sie als data", async () => {
    vi.mocked(getBookings).mockResolvedValue(buchungen)

    const { result } = renderHook(() => useBuchungen())

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual(buchungen)
    expect(result.current.error).toBeNull()
  })

  it("liefert den Fehler, wenn das Laden fehlschlägt", async () => {
    const fehler = new Error("kaputt")
    vi.mocked(getBookings).mockRejectedValue(fehler)

    const { result } = renderHook(() => useBuchungen())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe(fehler)
    expect(result.current.data).toEqual([])
  })
})
