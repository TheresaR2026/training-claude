import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { StandortKarte } from "./standort-karte"

describe("StandortKarte", () => {
  it("zeigt den aktiven Standort im Auslöser-Button", () => {
    render(<StandortKarte standortId="koeln" onSelect={() => {}} />)

    expect(screen.getByRole("button", { name: /Köln/ })).toBeInTheDocument()
  })

  it("öffnet die Karte und meldet die Auswahl eines Standorts per Klick", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<StandortKarte standortId="koeln" onSelect={onSelect} />)

    await user.click(screen.getByRole("button", { name: /Köln/ }))
    const berlin = await screen.findByRole("button", { name: "Standort Berlin" })
    await user.click(berlin)

    expect(onSelect).toHaveBeenCalledWith("berlin")
    // Nach der Auswahl schließt sich der Dialog wieder.
    expect(screen.queryByRole("button", { name: "Standort Berlin" })).not.toBeInTheDocument()
  })

  it("markiert den aktiven Standort und erlaubt die Auswahl per Tastatur", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<StandortKarte standortId="koeln" onSelect={onSelect} />)

    await user.click(screen.getByRole("button", { name: /Köln/ }))

    // Der aktive Standort trägt den Zusatz „(ausgewählt)" im aria-label.
    expect(
      await screen.findByRole("button", { name: "Standort Köln (ausgewählt)" }),
    ).toBeInTheDocument()

    // Auswahl per Enter-Taste auf einem fokussierten Pin.
    const hamburg = screen.getByRole("button", { name: "Standort Hamburg" })
    hamburg.focus()
    await user.keyboard("{Enter}")

    expect(onSelect).toHaveBeenCalledWith("hamburg")
  })
})
