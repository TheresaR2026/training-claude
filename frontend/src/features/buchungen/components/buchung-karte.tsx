import { Link } from "react-router-dom"
import { MapPin } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { formatDatumLang, formatZeitraum } from "@/lib/format"
import { getRaum, getStandort, type Buchung } from "@/lib/mock-data"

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
          </div>
          <div className="text-sm sm:text-right">
            <p className="font-medium">{formatDatumLang(buchung.datum)}</p>
            <p className="text-muted-foreground">
              {formatZeitraum(buchung.von, buchung.bis)}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
