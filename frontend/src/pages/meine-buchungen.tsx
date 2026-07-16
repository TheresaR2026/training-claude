import { useLayout } from "@/components/app-layout"
import { BuchungsUebersicht } from "@/features/buchungen/components/buchungs-uebersicht"

export function MeineBuchungenPage() {
  const { buchungen } = useLayout()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Meine Buchungen</h1>
        <p className="text-muted-foreground">
          Übersicht aller deiner Raumbuchungen
        </p>
      </div>

      <BuchungsUebersicht buchungen={buchungen} />
    </div>
  )
}
