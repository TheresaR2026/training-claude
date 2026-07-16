import { Link } from "react-router-dom"
import { MapPin, StickyNote } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { formatDatumLang, formatDauer, formatZeitraum } from "@/lib/format"
import { getRaum, getStandort, toMinutes, type Buchung } from "@/lib/mock-data"

/**
 * Eine Buchung als anklickbare Karte in der Buchungsübersicht (CLVN-023).
 * Der Klick führt zur Detailansicht der Buchung (CLVN-024).
 * Vergangene Buchungen werden abgeblendt dargestellt.
 */
export function BuchungKarte({
  buchung,
  vergangen,
}: {
  buchung: Buchung
  vergangen?: boolean
}) {
  const raum = getRaum(buchung.raumId)
  const standort = raum ? getStandort(raum.standortId) : undefined
  const dauer = formatDauer(toMinutes(buchung.bis) - toMinutes(buchung.von))

  return (
    <Link
      to={`/meine-buchungen/${buchung.id}`}
      className="rounded-xl transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card
        className={
          vergangen ? "opacity-60 hover:opacity-80" : "hover:border-primary/50"
        }
      >
        <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">{buchung.meetingtitel}</p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5" />
              {raum?.name} · {standort?.name}
            </p>
            {buchung.notiz && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <StickyNote className="size-3.5 shrink-0" />
                {buchung.notiz}
              </p>
            )}
          </div>
          <div className="text-sm sm:text-right">
            <p className="font-medium">{formatDatumLang(buchung.datum)}</p>
            <p className="text-muted-foreground">
              {formatZeitraum(buchung.von, buchung.bis)} · {dauer}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
