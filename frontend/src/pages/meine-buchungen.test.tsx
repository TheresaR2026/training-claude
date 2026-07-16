import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom"
import { MeineBuchungenPage } from "./meine-buchungen"
import type { LayoutContext } from "@/components/app-layout"
import type { Buchung } from "@/lib/mock-data"

// Stellt die Seite innerhalb eines Routers bereit, der den Layout-Context per
// Outlet liefert (wie AppLayout im echten Betrieb).
function renderSeite(context: Partial<LayoutContext>) {
  const vollerContext: LayoutContext = {
    standortId: "koeln",
    setStandortId: () => {},
    buchungen: [],
    buchungenLoading: false,
    buchungenError: null,
    bucheRaum: async () => ({}) as Buchung,
    zeit: "09:00",
    setZeit: () => {},
    ...context,
  }
  return render(
    <MemoryRouter initialEntries={["/meine-buchungen"]}>
      <Routes>
        <Route element={<Outlet context={vollerContext} />}>
          <Route path="meine-buchungen" element={<MeineBuchungenPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe("MeineBuchungenPage", () => {
  it("zeigt Überschrift und die geladenen Buchungen", () => {
    renderSeite({
      buchungen: [
        {
          id: "b1",
          raumId: "koeln-rheinblick",
          // in der Zukunft, damit die Buchung unter "Anstehend" erscheint
          datum: "2999-07-18",
          von: "09:00",
          bis: "10:30",
          meetingtitel: "Team-Sync",
        },
      ],
    })

    expect(
      screen.getByRole("heading", { name: "Meine Buchungen" }),
    ).toBeInTheDocument()
    expect(screen.getByText("Team-Sync")).toBeInTheDocument()
  })

  it("zeigt einen Ladezustand", () => {
    renderSeite({ buchungenLoading: true })

    expect(screen.getByText(/Buchungen werden geladen/i)).toBeInTheDocument()
  })

  it("zeigt eine Fehlermeldung", () => {
    renderSeite({ buchungenError: new Error("kaputt") })

    expect(
      screen.getByText(/Buchungen konnten nicht geladen werden/i),
    ).toBeInTheDocument()
  })
})
