import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { BuchungsUebersicht } from "./buchungs-uebersicht"
import type { Buchung } from "@/lib/mock-data"

const HEUTE = "2026-07-14"

function buchung(
  id: string,
  datum: string,
  meetingtitel: string,
  von = "09:00",
): Buchung {
  return { id, raumId: "koeln-rheinblick", datum, von, bis: "10:00", meetingtitel }
}

function renderUebersicht(buchungen: Buchung[]) {
  return render(
    <MemoryRouter>
      <BuchungsUebersicht buchungen={buchungen} heute={HEUTE} />
    </MemoryRouter>,
  )
}

// Findet die Section (Anstehend/Vergangen) über ihre Überschrift.
function section(name: string): HTMLElement {
  const el = screen.getByRole("heading", { name }).closest("section")
  if (!el) throw new Error(`Keine Section "${name}" gefunden`)
  return el
}

describe("BuchungsUebersicht (CLVN-023)", () => {
  it("zeigt bei fehlenden Buchungen einen Hinweis", () => {
    renderUebersicht([])

    expect(screen.getByText("Noch keine Buchungen")).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Anstehend" })).toBeNull()
  })

  it("listet anstehende Buchungen chronologisch (nächste zuerst)", () => {
    renderUebersicht([
      buchung("b3", "2026-07-22", "Kundenworkshop"),
      buchung("b1", "2026-07-14", "Team-Sync"),
      buchung("b2", "2026-07-18", "1:1 mit Anna"),
    ])

    const titel = within(section("Anstehend"))
      .getAllByRole("link")
      .map((l) => l.querySelector(".font-semibold")?.textContent)

    expect(titel).toEqual(["Team-Sync", "1:1 mit Anna", "Kundenworkshop"])
  })

  it("trennt vergangene von anstehenden Buchungen", () => {
    renderUebersicht([
      buchung("kommt", "2026-07-18", "Kommt bald"),
      buchung("alt", "2026-07-01", "Retrospektive"),
    ])

    expect(
      within(section("Anstehend")).getByText("Kommt bald"),
    ).toBeInTheDocument()
    expect(
      within(section("Vergangen")).getByText("Retrospektive"),
    ).toBeInTheDocument()
  })

  it("blendet vergangene Buchungen ab", () => {
    renderUebersicht([buchung("alt", "2026-07-01", "Retrospektive")])

    const karte = screen
      .getByText("Retrospektive")
      .closest('[data-slot="card"]')
    expect(karte).toHaveClass("opacity-60")
  })

  it("verlinkt jede Buchung zur Detailansicht", () => {
    renderUebersicht([buchung("b1", "2026-07-18", "Team-Sync")])

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/meine-buchungen/b1",
    )
  })
})
