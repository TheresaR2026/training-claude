import { describe, expect, it } from "vitest"
import { teileBuchungen } from "./buchungen"
import type { Buchung } from "@/lib/mock-data"

// Prototyp-Stichtag für die Tests.
const HEUTE = "2026-07-14"

function buchung(id: string, datum: string, von: string): Buchung {
  return { id, raumId: "koeln-dom", datum, von, bis: von, meetingtitel: id }
}

describe("teileBuchungen – Buchungsübersicht (CLVN-023)", () => {
  it("sortiert anstehende Buchungen chronologisch (nächste zuerst)", () => {
    const eingabe = [
      buchung("spaeter", "2026-07-22", "10:00"),
      buchung("heute", "2026-07-14", "09:00"),
      buchung("bald", "2026-07-18", "13:00"),
    ]

    const { anstehend } = teileBuchungen(eingabe, HEUTE)

    expect(anstehend.map((b) => b.id)).toEqual(["heute", "bald", "spaeter"])
  })

  it("sortiert Buchungen am selben Tag nach Startzeit", () => {
    const eingabe = [
      buchung("nachmittag", "2026-07-18", "15:00"),
      buchung("vormittag", "2026-07-18", "09:00"),
    ]

    const { anstehend } = teileBuchungen(eingabe, HEUTE)

    expect(anstehend.map((b) => b.id)).toEqual(["vormittag", "nachmittag"])
  })

  it("zählt den heutigen Tag zu den anstehenden Buchungen", () => {
    const { anstehend, vergangen } = teileBuchungen(
      [buchung("heute", HEUTE, "09:00")],
      HEUTE,
    )

    expect(anstehend.map((b) => b.id)).toEqual(["heute"])
    expect(vergangen).toEqual([])
  })

  it("trennt vergangene von anstehenden Buchungen (jüngste zuerst)", () => {
    const eingabe = [
      buchung("alt", "2026-07-01", "10:00"),
      buchung("aelter", "2026-06-15", "10:00"),
      buchung("kommt", "2026-07-18", "10:00"),
    ]

    const { anstehend, vergangen } = teileBuchungen(eingabe, HEUTE)

    expect(anstehend.map((b) => b.id)).toEqual(["kommt"])
    expect(vergangen.map((b) => b.id)).toEqual(["alt", "aelter"])
  })

  it("liefert leere Listen für keine Buchungen", () => {
    expect(teileBuchungen([], HEUTE)).toEqual({ anstehend: [], vergangen: [] })
  })

  it("verändert die Eingabeliste nicht", () => {
    const eingabe = [
      buchung("b", "2026-07-22", "10:00"),
      buchung("a", "2026-07-14", "09:00"),
    ]

    teileBuchungen(eingabe, HEUTE)

    expect(eingabe.map((b) => b.id)).toEqual(["b", "a"])
  })
})
