import { useEffect, useState } from "react"
import { getBookings } from "@/features/buchungen/api"
import { type Buchung } from "@/lib/mock-data"

/**
 * Lädt alle Raumbuchungen des Mitarbeiters (CLVN-023).
 * Liefert wie alle Server-Daten-Hooks `{ data, loading, error }`.
 */
export function useBuchungen() {
  const [data, setData] = useState<Buchung[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let aktiv = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    getBookings()
      .then((buchungen) => aktiv && setData(buchungen))
      .catch((e: unknown) => aktiv && setError(e as Error))
      .finally(() => aktiv && setLoading(false))
    return () => {
      aktiv = false
    }
  }, [])

  return { data, loading, error }
}
