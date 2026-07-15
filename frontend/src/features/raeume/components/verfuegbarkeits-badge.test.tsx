import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { VerfuegbarkeitsBadge } from "@/features/raeume/components/verfuegbarkeits-badge"

describe("VerfuegbarkeitsBadge", () => {
  it("zeigt \"Verfügbar\" für einen freien Raum", () => {
    render(<VerfuegbarkeitsBadge verfuegbar={true} />)
    expect(screen.getByText("Verfügbar")).toBeInTheDocument()
    expect(screen.queryByText("Belegt")).not.toBeInTheDocument()
  })

  it("zeigt \"Belegt\" für einen nicht verfügbaren Raum", () => {
    render(<VerfuegbarkeitsBadge verfuegbar={false} />)
    expect(screen.getByText("Belegt")).toBeInTheDocument()
    expect(screen.queryByText("Verfügbar")).not.toBeInTheDocument()
  })
})
