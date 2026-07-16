import { describe, expect, it } from "vitest"
import { raeumeMitMindestkapazitaet } from "@/features/raeume/kapazitaet"
import type { Konferenzraum } from "@/lib/mock-data"

// Minimaler Raum-Stub – nur die für den Filter relevante Kapazität zählt.
function raum(id: string, kapazitaet: number): Konferenzraum {
  return {
    id,
    name: id,
    standortId: "test",
    kapazitaet,
    ausstattung: [],
    etage: "1. OG",
    raumnummer: "1.01",
  }
}

describe("raeumeMitMindestkapazitaet (CLVN-004)", () => {
  const raeume = [raum("klein", 4), raum("mittel", 8), raum("gross", 20)]

  it("blendet Räume unter der Mindestkapazität aus", () => {
    const gefiltert = raeumeMitMindestkapazitaet(raeume, 8)
    expect(gefiltert.map((r) => r.id)).toEqual(["mittel", "gross"])
  })

  it("behält Räume, deren Kapazität genau der Mindestkapazität entspricht", () => {
    const gefiltert = raeumeMitMindestkapazitaet(raeume, 20)
    expect(gefiltert.map((r) => r.id)).toEqual(["gross"])
  })

  it("liefert alle Räume, wenn die Mindestkapazität dem Minimum entspricht", () => {
    const gefiltert = raeumeMitMindestkapazitaet(raeume, 4)
    expect(gefiltert).toHaveLength(3)
  })

  it("liefert eine leere Liste, wenn kein Raum groß genug ist", () => {
    expect(raeumeMitMindestkapazitaet(raeume, 21)).toEqual([])
  })
})
