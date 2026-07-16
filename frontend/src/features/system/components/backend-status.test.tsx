import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { BackendStatus } from "./backend-status"

describe("BackendStatus", () => {
  it("zeigt den Ladezustand während des Verbindungsaufbaus", () => {
    render(<BackendStatus data={null} loading error={null} />)

    expect(screen.getByText(/Verbinde mit Booking Service/)).toBeInTheDocument()
  })

  it("zeigt die Fehlerursache, wenn das Backend nicht erreichbar ist", () => {
    render(<BackendStatus data={null} loading={false} error={new Error("Zeitüberschreitung")} />)

    expect(screen.getByText(/Backend nicht erreichbar: Zeitüberschreitung/)).toBeInTheDocument()
  })

  it("zeigt die erfolgreiche Verbindung samt Antwort des Booking Service", () => {
    render(<BackendStatus data="pong" loading={false} error={null} />)

    expect(screen.getByText(/Backend verbunden/)).toBeInTheDocument()
    expect(screen.getByText(/pong/)).toBeInTheDocument()
  })
})
