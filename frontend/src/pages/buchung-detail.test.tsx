import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom"
import { BuchungDetailPage } from "./buchung-detail"
import type { LayoutContext } from "@/components/app-layout"
import type { Buchung } from "@/lib/mock-data"

const buchung: Buchung = {
  id: "b-1001",
  raumId: "koeln-rheinblick",
  datum: "2026-07-14",
  von: "09:00",
  bis: "10:00",
  meetingtitel: "Team-Sync",
}

// Rendert die Detailseite unter der Route /meine-buchungen/:id und stellt den
// Layout-Context per Outlet bereit (wie AppLayout im echten Betrieb).
function renderDetail(id: string, buchungen: Buchung[]) {
  const context: LayoutContext = {
    standortId: "koeln",
    setStandortId: () => {},
    buchungen,
    buchungenLoading: false,
    buchungenError: null,
    bucheRaum: async () => ({}) as Buchung,
    zeit: "09:00",
    setZeit: () => {},
  }
  return render(
    <MemoryRouter initialEntries={[`/meine-buchungen/${id}`]}>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route path="meine-buchungen/:id" element={<BuchungDetailPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe("BuchungDetailPage (CLVN-023 → CLVN-024)", () => {
  it("zeigt die Details der über die id gefundenen Buchung", () => {
    renderDetail("b-1001", [buchung])

    expect(
      screen.getByRole("heading", { name: "Team-Sync" }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Rheinblick · Köln/)).toBeInTheDocument()
    expect(screen.getByText("Dienstag, 14.07.2026")).toBeInTheDocument()
    expect(screen.getByText("09:00 – 10:00 Uhr")).toBeInTheDocument()
  })

  it("zeigt einen Hinweis, wenn keine Buchung zur id existiert", () => {
    renderDetail("gibt-es-nicht", [buchung])

    expect(screen.getByText("Buchung nicht gefunden.")).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Team-Sync" })).toBeNull()
  })

  it("bietet immer einen Weg zurück zur Übersicht", () => {
    renderDetail("gibt-es-nicht", [buchung])

    expect(
      screen.getByRole("link", { name: /Zurück zur Übersicht/ }),
    ).toHaveAttribute("href", "/meine-buchungen")
  })
})
