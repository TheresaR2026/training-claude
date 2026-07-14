import { CalendarX2, MapPin } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useLayout } from "@/components/app-layout"
import { formatDatumLang, formatZeitraum } from "@/lib/format"
import { getRaum, getStandort, type Buchung } from "@/lib/mock-data"

// Heutiges Datum des Prototyps (kein Backend).
const HEUTE = "2026-07-14"

function BuchungKarte({
  buchung,
  vergangen,
}: {
  buchung: Buchung
  vergangen?: boolean
}) {
  const raum = getRaum(buchung.raumId)
  const standort = raum ? getStandort(raum.standortId) : undefined

  return (
    <Card className={vergangen ? "opacity-60" : undefined}>
      <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">{buchung.meetingtitel}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5" />
            {raum?.name} · {standort?.name}
          </p>
        </div>
        <div className="text-sm sm:text-right">
          <p className="font-medium">{formatDatumLang(buchung.datum)}</p>
          <p className="text-muted-foreground">
            {formatZeitraum(buchung.von, buchung.bis)}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export function MeineBuchungenPage() {
  const { buchungen } = useLayout()

  const sortiert = [...buchungen].sort((a, b) =>
    `${a.datum} ${a.von}`.localeCompare(`${b.datum} ${b.von}`),
  )
  const anstehend = sortiert.filter((b) => b.datum >= HEUTE)
  const vergangen = sortiert.filter((b) => b.datum < HEUTE).reverse()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Meine Buchungen</h1>
        <p className="text-muted-foreground">
          Übersicht aller deiner Raumbuchungen
        </p>
      </div>

      {buchungen.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <CalendarX2 className="size-10 text-muted-foreground" />
          <div>
            <p className="font-medium">Noch keine Buchungen</p>
            <p className="text-sm text-muted-foreground">
              Du hast bisher keine Konferenzräume gebucht.
            </p>
          </div>
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">
              Anstehend
            </h2>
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
              <h2 className="text-sm font-medium text-muted-foreground">
                Vergangen
              </h2>
              {vergangen.map((b) => (
                <BuchungKarte key={b.id} buchung={b} vergangen />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  )
}
