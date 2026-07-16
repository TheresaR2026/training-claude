import { Link, useParams } from "react-router-dom"
import { ArrowLeft, MapPin } from "lucide-react"
import { useLayout } from "@/components/app-layout"
import { Card, CardContent } from "@/components/ui/card"
import { formatDatumLang, formatZeitraum } from "@/lib/format"
import { getRaum, getStandort } from "@/lib/mock-data"

/**
 * Platzhalter für die Detailansicht einer Buchung. Die vollständige Ansicht
 * folgt mit CLVN-024; hier wird nur die Navigation aus der Übersicht (CLVN-023)
 * bedient und ein Grundgerüst gezeigt.
 */
export function BuchungDetailPage() {
  const { id } = useParams()
  const { buchungen, buchungenLoading } = useLayout()
  const buchung = buchungen.find((b) => b.id === id)

  const raum = buchung ? getRaum(buchung.raumId) : undefined
  const standort = raum ? getStandort(raum.standortId) : undefined

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/meine-buchungen"
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Zurück zur Übersicht
      </Link>

      {buchungenLoading ? (
        <p className="text-muted-foreground">Buchung wird geladen …</p>
      ) : buchung ? (
        <>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {buchung.meetingtitel}
            </h1>
            <p className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="size-4" />
              {raum?.name} · {standort?.name}
            </p>
          </div>

          <Card>
            <CardContent className="flex flex-col gap-1 py-4">
              <p className="font-medium">{formatDatumLang(buchung.datum)}</p>
              <p className="text-muted-foreground">
                {formatZeitraum(buchung.von, buchung.bis)}
              </p>
            </CardContent>
          </Card>

          <p className="text-sm text-muted-foreground">
            Weitere Buchungsdetails folgen (CLVN-024).
          </p>
        </>
      ) : (
        <p className="text-muted-foreground">Buchung nicht gefunden.</p>
      )}
    </div>
  )
}
