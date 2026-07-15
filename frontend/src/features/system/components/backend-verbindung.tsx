import { useHello } from "@/features/system/hooks/use-hello"
import { BackendStatus } from "@/features/system/components/backend-status"

/**
 * Container: lädt den Verbindungsstatus über den Feature-Hook und reicht ihn
 * als Props an die Präsentationskomponente weiter.
 */
export function BackendVerbindung() {
  const { data, loading, error } = useHello()
  return <BackendStatus data={data} loading={loading} error={error} />
}
