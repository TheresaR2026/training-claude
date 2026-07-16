import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom"
import { MeineBuchungenPage } from "./meine-buchungen"
import type { LayoutContext } from "@/components/app-layout"
import type { Buchung } from "@/lib/mock-data"

// Stellt die Seite innerhalb eines Routers bereit, der den Layout-Context per
// Outlet liefert (wie AppLayout im echten Betrieb).
function renderSeite(buchungen: Buchung[]) {
  const context: LayoutContext = {
    standortId: "koeln",
    setStandortId: () => {},
    buchungen,
    bucheRaum: async () => ({}) as Buchung,
    zeit: "09:00",
    setZeit: () => {},
  }
  return render(
    <MemoryRouter initialEntries={["/meine-buchungen"]}>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route path="meine-buchungen" element={<MeineBuchungenPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe("MeineBuchungenPage", () => {
  it("zeigt Überschrift und die Buchungen aus dem Layout-Context", () => {
    renderSeite([
      {
        id: "b1",
        raumId: "koeln-rheinblick",
        datum: "2026-07-18",
        von: "09:00",
        bis: "10:30",
        meetingtitel: "Team-Sync",
      },
    ])

    expect(screen.getByRole("heading", { name: "Meine Buchungen" })).toBeInTheDocument()
    expect(screen.getByText("Team-Sync")).toBeInTheDocument()
  })
})
