import { describe, expect, it } from "vitest"
import {
  endeNachStart,
  istVerfuegbar,
  zeitraeumeUeberlappen,
} from "@/features/raeume/verfuegbarkeit"
import type { Belegung } from "@/lib/mock-data"

// Testdaten stützen sich auf die echten Mock-Belegungen (mock-data.ts) am
// 2026-07-14, u. a.:
//   koeln-dom         09:00–10:30 belegt
//   koeln-rheinblick  11:00–12:00 und 14:00–15:30 belegt
//   koeln-veedel      keine Belegung
const DATUM = "2026-07-14"

describe("endeNachStart", () => {
  it("akzeptiert eine Endzeit nach der Startzeit", () => {
    expect(endeNachStart("09:00", "10:00")).toBe(true)
  })

  it("lehnt eine gleiche Start- und Endzeit ab", () => {
    expect(endeNachStart("10:00", "10:00")).toBe(false)
  })

  it("lehnt eine Endzeit vor der Startzeit ab", () => {
    expect(endeNachStart("11:00", "10:00")).toBe(false)
  })
})

describe("zeitraeumeUeberlappen", () => {
  it("erkennt echte Überschneidungen", () => {
    expect(zeitraeumeUeberlappen("09:00", "10:00", "09:30", "10:30")).toBe(true)
  })

  it("behandelt angrenzende Zeiträume nicht als Überschneidung", () => {
    // 10:00–11:00 grenzt an 09:00–10:00, überlappt aber nicht.
    expect(zeitraeumeUeberlappen("10:00", "11:00", "09:00", "10:00")).toBe(false)
  })

  it("erkennt vollständig getrennte Zeiträume", () => {
    expect(zeitraeumeUeberlappen("09:00", "10:00", "14:00", "15:00")).toBe(false)
  })
})

describe("istVerfuegbar", () => {
  it("meldet einen freien Raum als verfügbar", () => {
    expect(istVerfuegbar("koeln-veedel", DATUM, "09:00", "10:00")).toBe(true)
  })

  it("meldet einen im Zeitraum belegten Raum als nicht verfügbar", () => {
    // koeln-dom ist 09:00–10:30 belegt.
    expect(istVerfuegbar("koeln-dom", DATUM, "09:00", "10:00")).toBe(false)
  })

  it("berücksichtigt bestehende Belegungen des Raums", () => {
    // 11:00–12:00 kollidiert mit einer Belegung von rheinblick ...
    expect(istVerfuegbar("koeln-rheinblick", DATUM, "11:00", "12:00")).toBe(false)
    // ... 12:00–13:00 liegt dazwischen und ist frei.
    expect(istVerfuegbar("koeln-rheinblick", DATUM, "12:00", "13:00")).toBe(true)
  })

  it("behandelt an eine Belegung angrenzende Zeiträume als verfügbar", () => {
    // koeln-dom endet 10:30 – ein Slot 10:30–11:30 ist frei.
    expect(istVerfuegbar("koeln-dom", DATUM, "10:30", "11:30")).toBe(true)
  })

  it("berücksichtigt zusätzliche Belegungen aus der laufenden Sitzung", () => {
    const zusatz: Belegung[] = [
      { raumId: "koeln-veedel", datum: DATUM, von: "09:00", bis: "10:00" },
    ]
    // Ohne Zusatz frei, mit kollidierender Sitzungs-Buchung belegt.
    expect(istVerfuegbar("koeln-veedel", DATUM, "09:00", "10:00", zusatz)).toBe(false)
    // Anderer Raum bleibt unberührt.
    expect(istVerfuegbar("koeln-dom", DATUM, "12:00", "13:00", zusatz)).toBe(true)
  })

  it("ignoriert Belegungen an einem anderen Datum", () => {
    expect(istVerfuegbar("koeln-dom", "2026-07-15", "09:00", "10:00")).toBe(true)
  })

  it("weist einen ungültigen Zeitraum (bis <= von) zurück", () => {
    expect(istVerfuegbar("koeln-veedel", DATUM, "10:00", "10:00")).toBe(false)
    expect(istVerfuegbar("koeln-veedel", DATUM, "11:00", "10:00")).toBe(false)
  })
})
