import { describe, expect, it } from "vitest"
import { minutenZuZeit, toMinutes } from "./mock-data"

describe("Zeit-Umrechnung", () => {
  it("wandelt eine Uhrzeit in Minuten seit Mitternacht um", () => {
    expect(toMinutes("00:00")).toBe(0)
    expect(toMinutes("09:30")).toBe(570)
    expect(toMinutes("23:59")).toBe(1439)
  })

  it("wandelt Minuten seit Mitternacht zurück in eine Uhrzeit mit führenden Nullen", () => {
    expect(minutenZuZeit(0)).toBe("00:00")
    expect(minutenZuZeit(570)).toBe("09:30")
    expect(minutenZuZeit(1439)).toBe("23:59")
  })

  it("ist zu toMinutes invers", () => {
    expect(minutenZuZeit(toMinutes("14:05"))).toBe("14:05")
  })
})
