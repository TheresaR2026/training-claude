import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { BuchungBestaetigung } from "./buchung-bestaetigung"
import { Dialog, DialogContent } from "@/components/ui/dialog"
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

// Die Bestätigung lebt als Erfolgsschritt im Buchungsdialog und braucht daher
// den Dialog-Kontext (DialogTitle/Description). Deshalb im Test genauso einbetten.
function renderBestaetigung(
  b: Buchung,
  onWeitereBuchung: () => void = vi.fn(),
) {
  render(
    <MemoryRouter>
      <Dialog open>
        <DialogContent>
          <BuchungBestaetigung buchung={b} onWeitereBuchung={onWeitereBuchung} />
        </DialogContent>
      </Dialog>
    </MemoryRouter>,
  )
  return { onWeitereBuchung }
}

describe("BuchungBestaetigung (CLVN-020)", () => {
  it("zeigt eine Bestätigungsmeldung nach erfolgreicher Buchung", () => {
    renderBestaetigung(buchung())

    expect(
      screen.getByRole("heading", { name: "Buchung bestätigt" }),
    ).toBeInTheDocument()
  })

  it("nennt den gebuchten Raum und dessen Standort", () => {
    renderBestaetigung(buchung())

    expect(screen.getByText("Rheinblick")).toBeInTheDocument()
    expect(screen.getByText(/Köln/)).toBeInTheDocument()
  })

  it("zeigt Datum und Zeitraum der Buchung", () => {
    renderBestaetigung(buchung({ datum: "2026-07-18", von: "09:00", bis: "10:30" }))

    expect(screen.getByText("Samstag, 18.07.2026")).toBeInTheDocument()
    expect(screen.getByText("09:00 – 10:30 Uhr")).toBeInTheDocument()
  })

  it("zeigt den eingegebenen Meetingtitel", () => {
    renderBestaetigung(buchung({ meetingtitel: "Kundenworkshop" }))

    expect(screen.getByText("Kundenworkshop")).toBeInTheDocument()
  })

  it("zeigt die Buchungsnotiz, wenn vorhanden", () => {
    renderBestaetigung(buchung({ notiz: "Bitte Beamer bereitstellen" }))

    expect(screen.getByText("Bitte Beamer bereitstellen")).toBeInTheDocument()
  })

  it("blendet die Notiz aus, wenn keine vorhanden ist", () => {
    renderBestaetigung(buchung({ notiz: undefined }))

    expect(screen.queryByText(/Notiz:/)).toBeNull()
  })

  it("verlinkt von der Bestätigung zur Buchungsübersicht", () => {
    renderBestaetigung(buchung())

    expect(
      screen.getByRole("link", { name: "Zu Meine Buchungen" }),
    ).toHaveAttribute("href", "/meine-buchungen")
  })

  it("löst 'Weitere Buchung' aus, um eine weitere Buchung anzulegen", async () => {
    const onWeitereBuchung = vi.fn()
    renderBestaetigung(buchung(), onWeitereBuchung)

    await userEvent.click(
      screen.getByRole("button", { name: "Weitere Buchung" }),
    )

    expect(onWeitereBuchung).toHaveBeenCalledOnce()
  })
})
