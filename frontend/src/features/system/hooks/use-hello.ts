import { useEffect, useState } from "react"
import { getHello } from "@/features/system/api"

/**
 * Lädt die Antwort des Verbindungstest-Endpunkts.
 * Liefert wie alle Server-Daten-Hooks `{ data, loading, error }`.
 */
export function useHello() {
  const [data, setData] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let aktiv = true
    // Ladezustand vor dem Abruf setzen (Standard-Fetch-Muster); bei erneutem
    // Lauf soll wieder „lädt" gelten.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    getHello()
      .then((text) => aktiv && setData(text))
      .catch((e: unknown) => aktiv && setError(e as Error))
      .finally(() => aktiv && setLoading(false))
    return () => {
      aktiv = false
    }
  }, [])

  return { data, loading, error }
}
