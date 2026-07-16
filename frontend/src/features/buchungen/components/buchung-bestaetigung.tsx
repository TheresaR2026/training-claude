import { Link } from "react-router-dom"
import { CircleCheck } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { formatDatumLang, formatZeitraum } from "@/lib/format"
import { bestaetigungsDetails } from "@/features/buchungen/bestaetigung"
import { type Buchung } from "@/lib/mock-data"

/**
 * Bestätigung einer erfolgreich abgesendeten Raumbuchung (CLVN-020). Fasst Raum,
 * Standort, Datum, Zeitraum, Meetingtitel und (falls vorhanden) die Notiz
 * zusammen und bietet den Weg zurück ins Buchungsformular oder in die
 * Buchungsübersicht. Wird als Erfolgsschritt im Buchungsdialog gezeigt und geht
 * daher davon aus, innerhalb eines Dialogs (Kontext für Titel/Beschreibung) zu
 * liegen. Reine Präsentation – die Buchung kommt als Prop herein.
 */
export function BuchungBestaetigung({
  buchung,
  onWeitereBuchung,
}: {
  buchung: Buchung
  /** Zurück zum Formular für eine weitere Buchung (schließt i. d. R. den Dialog). */
  onWeitereBuchung: () => void
}) {
  const details = bestaetigungsDetails(buchung)

  return (
    <div className="flex flex-col items-center gap-4 p-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
        <CircleCheck className="size-8" />
      </div>
      <div>
        <DialogTitle className="text-xl">Buchung bestätigt</DialogTitle>
        <DialogDescription className="mt-1">
          Dein Konferenzraum ist reserviert.
        </DialogDescription>
      </div>
      <div className="w-full rounded-lg border bg-muted/40 p-4 text-left text-sm">
        <p className="text-base font-semibold">
          {details.raumName}
          <span className="font-normal text-muted-foreground">
            {" "}
            · {details.standortName}
          </span>
        </p>
        <p className="mt-1 text-muted-foreground">
          {formatDatumLang(details.datum)}
        </p>
        <p className="text-muted-foreground">
          {formatZeitraum(details.von, details.bis)}
        </p>
        <Separator className="my-3" />
        <p>
          <span className="text-muted-foreground">Meeting: </span>
          {details.meetingtitel}
        </p>
        {details.notiz && (
          <p className="mt-1">
            <span className="text-muted-foreground">Notiz: </span>
            {details.notiz}
          </p>
        )}
      </div>
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button variant="outline" className="flex-1" onClick={onWeitereBuchung}>
          Weitere Buchung
        </Button>
        <Link to="/meine-buchungen" className={cn(buttonVariants(), "flex-1")}>
          Zu Meine Buchungen
        </Link>
      </div>
    </div>
  )
}
