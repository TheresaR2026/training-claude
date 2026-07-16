import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { BuchungKarte } from "./buchung-karte"
import type { Buchung } from "@/lib/mock-data"

// koeln-rheinblick liegt am Standort Köln (siehe Mock-Daten).
const buchung: Buchung = {
  id: "b-1001",
  raumId: "koeln-rheinblick",
  datum: "2026-07-14",
  von: "09:00",
  bis: "10:00",
  meetingtitel: "Team-Sync",
}

function renderKarte(props: Partial<Parameters<typeof BuchungKarte>[0]> = {}) {
  return render(
    <MemoryRouter>
      <BuchungKarte buchung={buchung} {...props} />
    </MemoryRouter>,
  )
}

describe("BuchungKarte (CLVN-023)", () => {
  it("zeigt Meetingtitel, Raum, Standort, Datum und Zeitraum", () => {
    renderKarte()

    expect(screen.getByText("Team-Sync")).toBeInTheDocument()
    expect(screen.getByText(/Rheinblick · Köln/)).toBeInTheDocument()
    expect(screen.getByText("Dienstag, 14.07.2026")).toBeInTheDocument()
    expect(screen.getByText(/09:00 – 10:00 Uhr/)).toBeInTheDocument()
  })

  it("verlinkt zur Detailansicht der Buchung (CLVN-024)", () => {
    renderKarte()

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/meine-buchungen/b-1001",
    )
  })

  it("blendet vergangene Buchungen ab", () => {
    const { container } = renderKarte({ vergangen: true })

    expect(container.querySelector('[data-slot="card"]')).toHaveClass(
      "opacity-60",
    )
  })

  it("zeigt die Dauer der Buchung", () => {
    renderKarte()

    // 09:00–10:00 = 60 Minuten.
    expect(screen.getByText(/1 Std/)).toBeInTheDocument()
  })

  it("zeigt die Notiz, wenn vorhanden", () => {
    renderKarte({ buchung: { ...buchung, notiz: "Beamer vorbereiten" } })

    expect(screen.getByText("Beamer vorbereiten")).toBeInTheDocument()
  })

  it("zeigt keine Notiz, wenn keine vorhanden ist", () => {
    const { container } = renderKarte()

    expect(container.textContent).not.toContain("Beamer vorbereiten")
  })
})
