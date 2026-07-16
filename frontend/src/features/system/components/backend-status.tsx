import { cn } from "@/lib/utils"

interface BackendStatusProps {
  data: string | null
  loading: boolean
  error: Error | null
  className?: string
}

/**
 * Präsentationskomponente: zeigt den Verbindungsstatus zum Booking Service.
 * Lädt selbst keine Daten – erhält alles per Props (siehe architecture.md).
 */
export function BackendStatus({
  data,
  loading,
  error,
  className,
}: BackendStatusProps) {
  const { farbe, text } = loading
    ? { farbe: "bg-muted-foreground animate-pulse", text: "Verbinde mit Booking Service …" }
    : error
      ? { farbe: "bg-destructive", text: `Backend nicht erreichbar: ${error.message}` }
      : { farbe: "bg-green-500", text: `Backend verbunden – Antwort: „${data}“` }

  return (
    <p
      className={cn(
        "flex items-center justify-center gap-2 text-xs text-muted-foreground",
        className,
      )}
    >
      <span className={cn("inline-block size-2 rounded-full", farbe)} aria-hidden />
      <span>{text}</span>
    </p>
  )
}
