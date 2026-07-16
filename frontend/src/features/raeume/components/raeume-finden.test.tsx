import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom"
import { RaeumeFindenPage } from "@/pages/raeume-finden"
import type { LayoutContext } from "@/components/app-layout"
import type { Buchung } from "@/lib/mock-data"

// Baut den Seiten-Baum innerhalb eines Routers, der den Layout-Context per
// Outlet bereitstellt (wie AppLayout im echten Betrieb).
function raeumeFindenTree(ctx: Partial<LayoutContext> = {}) {
  const context: LayoutContext = {
    standortId: "koeln",
    setStandortId: () => {},
    buchungen: [],
    buchungenLoading: false,
    buchungenError: null,
    bucheRaum: async () => ({}) as Buchung,
    zeit: "09:00",
    setZeit: () => {},
    ...ctx,
  }
  return (
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route index element={<RaeumeFindenPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

function renderRaeumeFinden(ctx: Partial<LayoutContext> = {}) {
  return render(raeumeFindenTree(ctx))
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

describe("RaeumeFindenPage – Kapazitätsfilter (CLVN-004)", () => {
  // Standort Köln: Veedel (4), Dom (6), Rheinblick (12), Kranhaus (20).
  // Der Slider läuft von der kleinsten (4) bis zur größten (20) Kapazität.

  it("zeigt standardmäßig alle Räume des Standorts", () => {
    renderRaeumeFinden()
    for (const name of ["Veedel", "Dom", "Rheinblick", "Kranhaus"]) {
      expect(screen.getByText(name)).toBeInTheDocument()
    }
  })

  // Der base-ui-Slider rendert ein verstecktes <input type="range">; in jsdom
  // bleibt der Thumb ohne Layout unsichtbar, daher hidden: true.
  function kapazitaetsSlider(): HTMLInputElement {
    return screen.getByRole("slider", { hidden: true }) as HTMLInputElement
  }

  // BEKANNTE TEST-GRENZE (jsdom + @base-ui/react Slider):
  // Der Filter greift bewusst erst beim Loslassen des Sliders (onValueCommitted),
  // nicht bei jeder Zwischenposition während des Ziehens (onValueChange) – siehe
  // raeume-finden.tsx. Diese Tests validieren nur das ERGEBNIS des Filterns
  // (welche Räume sichtbar sind), nicht das "erst beim Loslassen"-Verhalten:
  // `fireEvent.change` löst am <input type="range"> intern beide Callbacks
  // (onValueChange UND onValueCommitted) synchron aus. Nur echtes Pointer-Dragging
  // trennt beide auf – das lässt sich in jsdom (ohne Layout) nicht zuverlässig
  // nachstellen. Ein Regress "filtert schon während des Ziehens" würde daher hier
  // NICHT auffallen; die Trennung ist nur manuell/E2E im Browser verifizierbar.

  it("blendet zu kleine Räume aus, wenn die Mindestkapazität erhöht wird", () => {
    renderRaeumeFinden()

    fireEvent.change(kapazitaetsSlider(), { target: { value: "20" } })

    expect(screen.getByText("Kranhaus")).toBeInTheDocument()
    expect(screen.queryByText("Veedel")).not.toBeInTheDocument()
    expect(screen.queryByText("Dom")).not.toBeInTheDocument()
    expect(screen.queryByText("Rheinblick")).not.toBeInTheDocument()
  })

  it("macht die aktive Mindestkapazität sichtbar", () => {
    renderRaeumeFinden()

    fireEvent.change(kapazitaetsSlider(), { target: { value: "12" } })

    // Der Wert steht in einem eigenen <span> (feste Breite gegen Layout-Sprünge),
    // daher über den gesamten Label-Text statt eines einzelnen Textknotens prüfen.
    expect(screen.getByText("Mind. Kapazität:", { exact: false })).toHaveTextContent(
      "Mind. Kapazität: 12 Personen",
    )
  })

  it("stellt über \"Zurücksetzen\" wieder alle Räume her", async () => {
    const user = userEvent.setup()
    renderRaeumeFinden()

    fireEvent.change(kapazitaetsSlider(), { target: { value: "20" } })
    expect(screen.queryByText("Veedel")).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Zurücksetzen" }))

    for (const name of ["Veedel", "Dom", "Rheinblick", "Kranhaus"]) {
      expect(screen.getByText(name)).toBeInTheDocument()
    }
    // Zurücksetzen muss beide Zustände zurückziehen: die Liste (oben) UND den
    // Live-Anzeigewert (Label + Slider-Thumb). Sonst bliebe die Anzeige bei 20
    // stehen, obwohl wieder alle Räume sichtbar sind.
    expect(screen.getByText("Mind. Kapazität:", { exact: false })).toHaveTextContent(
      "Mind. Kapazität: 4 Personen",
    )
    expect(kapazitaetsSlider().value).toBe("4")
  })

  it("stellt dem Slider einen zugänglichen Namen bereit", () => {
    renderRaeumeFinden()
    // Der Name muss auf dem fokussierbaren <input type="range"> liegen, nicht
    // auf dem umschließenden group-Wrapper. (In jsdom bleibt der Thumb ohne
    // Layout unsichtbar, daher wird das Attribut direkt geprüft statt über den
    // berechneten Accessible Name.)
    expect(kapazitaetsSlider()).toHaveAttribute("aria-label", "Mindestkapazität")
  })

  it("setzt den Kapazitätsfilter beim Standortwechsel zurück", () => {
    // In Köln (kleinster Raum 4) auf die größte Kapazität (20) filtern …
    const { rerender } = render(raeumeFindenTree({ standortId: "koeln" }))
    fireEvent.change(kapazitaetsSlider(), { target: { value: "20" } })
    expect(screen.queryByText("Veedel")).not.toBeInTheDocument()

    // … dann Standort wechseln (Berlin, kleinster Raum 8). Der Filter darf
    // nicht auf 20 stehen bleiben, sonst würden Berliner Räume fälschlich
    // ausgeblendet.
    rerender(raeumeFindenTree({ standortId: "berlin" }))

    expect(kapazitaetsSlider().value).toBe("8")
    expect(screen.getByText("Spree")).toBeInTheDocument() // Kapazität 8, wieder sichtbar
  })
})
