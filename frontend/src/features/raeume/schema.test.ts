import { describe, expect, it } from "vitest"
import { zeitraumSchema } from "@/features/raeume/schema"

describe("zeitraumSchema", () => {
  it("akzeptiert einen gültigen Zeitraum", () => {
    const ergebnis = zeitraumSchema.safeParse({
      datum: "2026-07-14",
      von: "09:00",
      bis: "10:00",
    })
    expect(ergebnis.success).toBe(true)
  })

  it("lehnt einen Zeitraum ab, dessen Ende nicht nach dem Start liegt", () => {
    const ergebnis = zeitraumSchema.safeParse({
      datum: "2026-07-14",
      von: "10:00",
      bis: "10:00",
    })
    expect(ergebnis.success).toBe(false)
    if (!ergebnis.success) {
      expect(ergebnis.error.issues[0]?.message).toMatch(/nach der Startzeit/)
    }
  })

  it("lehnt ein ungültiges Zeitformat ab", () => {
    const ergebnis = zeitraumSchema.safeParse({
      datum: "2026-07-14",
      von: "9 Uhr",
      bis: "10:00",
    })
    expect(ergebnis.success).toBe(false)
  })

  it("lehnt ein ungültiges Datumsformat ab", () => {
    const ergebnis = zeitraumSchema.safeParse({
      datum: "14.07.2026",
      von: "09:00",
      bis: "10:00",
    })
    expect(ergebnis.success).toBe(false)
  })
})
