import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { RaumBuchungDialog } from "./raum-buchung-dialog"
import { ApiError } from "@/api/client"
import { getRaum, type Buchung } from "@/lib/mock-data"

// bucheRaum wird als Layout-Kontext gemockt: kein echter Booking-Service-Aufruf,
// die Antwort spiegelt die abgesendete Buchung mit vergebener ID.
const bucheRaum = vi.fn()
vi.mock("@/components/app-layout", () => ({
  useLayout: () => ({ buchungen: [], bucheRaum }),
}))

// Ein weit in der Zukunft liegender, in den Mock-Daten unbelegte Zeitraum, damit
// der Raum verfügbar ist und die Buchung abgesendet werden kann.
const RAUM = getRaum("koeln-rheinblick")!
const DATUM = "2026-12-31"
const VON = "09:00"
const BIS = "10:00"

function gespeicherteBuchung(meetingtitel: string, notiz?: string): Buchung {
  return { id: "neu-1", raumId: RAUM.id, datum: DATUM, von: VON, bis: BIS, meetingtitel, notiz }
}

function renderDialog() {
  render(
    <MemoryRouter>
      <RaumBuchungDialog
        raum={RAUM}
        datum={DATUM}
        von={VON}
        bis={BIS}
        open
        onOpenChange={() => {}}
      />
    </MemoryRouter>,
  )
}

describe("RaumBuchungDialog – Verdrahtung der Bestätigung (CLVN-019/020)", () => {
  it("zeigt nach erfolgreichem Absenden die Buchungsbestätigung mit den abgesendeten Daten", async () => {
    bucheRaum.mockResolvedValueOnce(gespeicherteBuchung("Team-Sync"))

    renderDialog()

    await userEvent.type(screen.getByLabelText(/Meetingtitel/), "Team-Sync")
    await userEvent.click(screen.getByRole("button", { name: "Buchung absenden" }))

    expect(
      await screen.findByRole("heading", { name: "Buchung bestätigt" }),
    ).toBeInTheDocument()
    expect(screen.getByText("Rheinblick")).toBeInTheDocument()
    expect(screen.getByText("Team-Sync")).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Zu Meine Buchungen" }),
    ).toHaveAttribute("href", "/meine-buchungen")

    expect(bucheRaum).toHaveBeenCalledWith(
      expect.objectContaining({ raumId: RAUM.id, meetingtitel: "Team-Sync" }),
    )
  })

  it("zeigt bei einem Fehler eine Meldung und keine Bestätigung", async () => {
    bucheRaum.mockRejectedValueOnce(
      new ApiError(409, "Der Raum ist inzwischen belegt."),
    )

    renderDialog()

    await userEvent.type(screen.getByLabelText(/Meetingtitel/), "Team-Sync")
    await userEvent.click(screen.getByRole("button", { name: "Buchung absenden" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Der Raum ist inzwischen belegt.",
    )
    expect(
      screen.queryByRole("heading", { name: "Buchung bestätigt" }),
    ).toBeNull()
  })
})
