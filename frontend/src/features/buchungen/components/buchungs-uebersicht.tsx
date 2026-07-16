import { CalendarX2 } from "lucide-react"
import { teileBuchungen } from "@/features/buchungen/buchungen"
import { BuchungKarte } from "@/features/buchungen/components/buchung-karte"
import { heuteIso } from "@/lib/format"
import { type Buchung } from "@/lib/mock-data"

/**
 * Übersicht aller Raumbuchungen des Mitarbeiters (CLVN-023): chronologisch
 * sortiert, in "Anstehend" und "Vergangen" geteilt, mit Hinweis bei leerer
 * Liste. Reine Präsentation – die Buchungen kommen als Prop herein.
 *
 * `heute` bestimmt die Trennung anstehend/vergangen und ist als Prop
 * überschreibbar (Tests); ohne Angabe zählt das echte heutige Datum.
 */
export function BuchungsUebersicht({
  buchungen,
  heute = heuteIso(),
}: {
  buchungen: Buchung[]
  heute?: string
}) {
  if (buchungen.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
        <CalendarX2 className="size-10 text-muted-foreground" />
        <div>
          <p className="font-medium">Noch keine Buchungen</p>
          <p className="text-sm text-muted-foreground">
            Du hast bisher keine Konferenzräume gebucht.
          </p>
        </div>
      </div>
    )
  }

  const { anstehend, vergangen } = teileBuchungen(buchungen, heute)

  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Anstehend</h2>
        {anstehend.length > 0 ? (
          anstehend.map((b) => <BuchungKarte key={b.id} buchung={b} />)
        ) : (
          <p className="text-sm text-muted-foreground">
            Keine anstehenden Buchungen.
          </p>
        )}
      </section>

      {vergangen.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Vergangen</h2>
          {vergangen.map((b) => (
            <BuchungKarte key={b.id} buchung={b} vergangen />
          ))}
        </section>
      )}
    </>
  )
}
