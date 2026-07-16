import { describe, expect, it } from "vitest"
import { bestaetigungsDetails } from "./bestaetigung"
import type { Buchung } from "@/lib/mock-data"

function buchung(overrides: Partial<Buchung> = {}): Buchung {
  return {
    id: "b1",
    raumId: "koeln-rheinblick",
    datum: "2026-07-18",
    von: "09:00",
    bis: "10:30",
    meetingtitel: "Team-Sync",
    ...overrides,
  }
}

describe("bestaetigungsDetails – Buchungsbestätigung (CLVN-020)", () => {
  it("löst Raum- und Standortnamen aus der raumId auf", () => {
    const details = bestaetigungsDetails(buchung())

    expect(details.raumName).toBe("Rheinblick")
    expect(details.standortName).toBe("Köln")
  })

  it("übernimmt Datum, Zeitraum und Meetingtitel unverändert", () => {
    const details = bestaetigungsDetails(
      buchung({ datum: "2026-07-20", von: "13:00", bis: "14:00", meetingtitel: "Workshop" }),
    )

    expect(details.datum).toBe("2026-07-20")
    expect(details.von).toBe("13:00")
    expect(details.bis).toBe("14:00")
    expect(details.meetingtitel).toBe("Workshop")
  })

  it("enthält die Notiz, wenn eine vorhanden ist", () => {
    const details = bestaetigungsDetails(buchung({ notiz: "Bitte Beamer bereitstellen" }))

    expect(details.notiz).toBe("Bitte Beamer bereitstellen")
  })

  it("lässt die Notiz weg, wenn keine oder nur Leerzeichen vorhanden sind", () => {
    expect(bestaetigungsDetails(buchung()).notiz).toBeUndefined()
    expect(bestaetigungsDetails(buchung({ notiz: "" })).notiz).toBeUndefined()
    expect(bestaetigungsDetails(buchung({ notiz: "   " })).notiz).toBeUndefined()
  })

  it("liefert verständliche Platzhalter für eine unbekannte raumId", () => {
    const details = bestaetigungsDetails(buchung({ raumId: "gibt-es-nicht" }))

    expect(details.raumName).toBe("Unbekannter Raum")
    expect(details.standortName).toBe("Unbekannter Standort")
  })
})
