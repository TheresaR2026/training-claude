import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"

// Der Container reicht nur den Hook-Zustand an die Präsentation weiter, daher
// wird der Feature-Hook gemockt.
vi.mock("@/features/system/hooks/use-hello", () => ({
  useHello: () => ({ data: "pong", loading: false, error: null }),
}))

import { BackendVerbindung } from "./backend-verbindung"

describe("BackendVerbindung", () => {
  it("reicht den Zustand des useHello-Hooks an die Statusanzeige weiter", () => {
    render(<BackendVerbindung />)

    expect(screen.getByText(/Backend verbunden/)).toBeInTheDocument()
    expect(screen.getByText(/pong/)).toBeInTheDocument()
  })
})
