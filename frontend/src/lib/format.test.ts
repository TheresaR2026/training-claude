import { describe, expect, it } from "vitest"
import { formatDauer, heuteIso } from "./format"

describe("formatDauer", () => {
  it("formatiert volle Stunden", () => {
    expect(formatDauer(120)).toBe("2 Std")
  })

  it("formatiert halbe Stunden", () => {
    expect(formatDauer(90)).toBe("1,5 Std")
  })

  it("formatiert reine Minuten", () => {
    expect(formatDauer(30)).toBe("30 Min")
  })

  it("formatiert Stunden mit Restminuten", () => {
    expect(formatDauer(75)).toBe("1 Std 15 Min")
  })
})

describe("heuteIso", () => {
  it("formatiert ein Datum als ISO-Datum (yyyy-mm-dd)", () => {
    expect(heuteIso(new Date(2026, 6, 5))).toBe("2026-07-05")
  })

  it("nutzt ohne Argument das aktuelle Datum", () => {
    expect(heuteIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
