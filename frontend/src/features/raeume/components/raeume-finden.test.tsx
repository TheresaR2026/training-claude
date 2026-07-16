import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom"
import { RaeumeFindenPage } from "@/pages/raeume-finden"
import type { LayoutContext } from "@/components/app-layout"
import type { Buchung } from "@/lib/mock-data"

// Rendert die Seite innerhalb eines Routers, der den Layout-Context per
// Outlet bereitstellt (wie AppLayout im echten Betrieb).
function renderRaeumeFinden(ctx: Partial<LayoutContext> = {}) {
  const context: LayoutContext = {
    standortId: "koeln",
    setStandortId: () => {},
    buchungen: [],
    bucheRaum: async () => ({}) as Buchung,
    zeit: "09:00",
    setZeit: () => {},
    ...ctx,
  }
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route index element={<RaeumeFindenPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

// Liefert die Karte (Card) zu einem Raumnamen.
function raumKarte(name: string): HTMLElement {
  const karte = screen.getByText(name).closest('[data-slot="card"]')
  if (!karte) throw new Error(`Keine Karte für Raum "${name}" gefunden`)
  return karte as HTMLElement
}

describe("RaeumeFindenPage – Verfügbarkeit (CLVN-010)", () => {
  // Standort Köln, 2026-07-14 (Default-Datum), 09:00–10:00 (Default-Dauer 60 min).
  // Aus den Mock-Belegungen: koeln-dom ist 09:00–10:30 belegt, koeln-veedel frei.

  it("kennzeichnet einen belegten Raum als \"Belegt\"", () => {
    renderRaeumeFinden()
    expect(within(raumKarte("Dom")).getByText("Belegt")).toBeInTheDocument()
  })

  it("kennzeichnet einen freien Raum als \"Verfügbar\"", () => {
    renderRaeumeFinden()
    expect(within(raumKarte("Veedel")).getByText("Verfügbar")).toBeInTheDocument()
  })

  it("bietet bei jedem Raum den Weg zur Buchung an", () => {
    renderRaeumeFinden()
    expect(
      within(raumKarte("Veedel")).getByRole("button", { name: "Details & buchen" }),
    ).toBeInTheDocument()
  })

  it("berücksichtigt Buchungen aus der laufenden Sitzung", () => {
    // Eine Sitzungs-Buchung belegt Veedel im geprüften Zeitraum.
    const buchungen: Buchung[] = [
      {
        id: "b-test",
        raumId: "koeln-veedel",
        datum: "2026-07-14",
        von: "09:00",
        bis: "10:00",
        meetingtitel: "Test",
      },
    ]
    renderRaeumeFinden({ buchungen })
    expect(within(raumKarte("Veedel")).getByText("Belegt")).toBeInTheDocument()
  })
})
