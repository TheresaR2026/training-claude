import { AlertCircle, Loader2 } from "lucide-react"
import { useLayout } from "@/components/app-layout"
import { BuchungsUebersicht } from "@/features/buchungen/components/buchungs-uebersicht"

export function MeineBuchungenPage() {
  const {
    buchungen,
    buchungenLoading: loading,
    buchungenError: error,
  } = useLayout()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Meine Buchungen</h1>
        <p className="text-muted-foreground">
          Übersicht aller deiner Raumbuchungen
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          <span>Buchungen werden geladen …</span>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/50 py-16 text-center text-destructive">
          <AlertCircle className="size-10" />
          <div>
            <p className="font-medium">Buchungen konnten nicht geladen werden</p>
            <p className="text-sm text-destructive/80">
              Bitte versuche es später erneut.
            </p>
          </div>
        </div>
      ) : (
        <BuchungsUebersicht buchungen={buchungen} />
      )}
    </div>
  )
}
