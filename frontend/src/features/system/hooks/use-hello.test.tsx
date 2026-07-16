import { renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// Die Feature-API wird gemockt, damit der Hook isoliert getestet wird – ohne
// echten HTTP-Aufruf (siehe architecture.md: Hook ruft nur die Feature-API).
vi.mock("@/features/system/api", () => ({
  getHello: vi.fn(),
}))

import { getHello } from "@/features/system/api"
import { useHello } from "./use-hello"

const getHelloMock = vi.mocked(getHello)

beforeEach(() => {
  getHelloMock.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("useHello", () => {
  it("startet im Ladezustand", () => {
    getHelloMock.mockReturnValue(new Promise(() => {}))

    const { result } = renderHook(() => useHello())

    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it("liefert die Daten und beendet den Ladezustand bei Erfolg", async () => {
    getHelloMock.mockResolvedValue("Hallo Calvin")

    const { result } = renderHook(() => useHello())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBe("Hallo Calvin")
    expect(result.current.error).toBeNull()
  })

  it("setzt den Fehler und beendet den Ladezustand bei einem Fehlschlag", async () => {
    const fehler = new Error("Backend nicht erreichbar")
    getHelloMock.mockRejectedValue(fehler)

    const { result } = renderHook(() => useHello())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe(fehler)
    expect(result.current.data).toBeNull()
  })

  it("setzt nach dem Unmount keinen State mehr (Cleanup)", async () => {
    let aufloesen: (text: string) => void = () => {}
    getHelloMock.mockReturnValue(
      new Promise((resolve) => {
        aufloesen = resolve
      }),
    )

    const { result, unmount } = renderHook(() => useHello())
    unmount()
    aufloesen("zu spät")

    // Der Wert darf nach dem Unmount nicht mehr übernommen werden.
    await Promise.resolve()
    expect(result.current.data).toBeNull()
  })
})
