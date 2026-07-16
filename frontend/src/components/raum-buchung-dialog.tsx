import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { CalendarDays, CircleCheck, Clock, MapPin, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { AusstattungListe, RaumMonogramm } from "@/components/raum-bausteine"
import { VerfuegbarkeitsBadge } from "@/features/raeume/components/verfuegbarkeits-badge"
import { useLayout } from "@/components/app-layout"
import { ApiError } from "@/api/client"
import { formatDatumLang, formatZeitraum } from "@/lib/format"
import { istVerfuegbar } from "@/features/raeume/verfuegbarkeit"
import {
  buchungAlsBelegung,
  getBelegungen,
  getStandort,
  toMinutes,
  type Buchung,
  type Konferenzraum,
} from "@/lib/mock-data"

interface RaumBuchungDialogProps {
  raum: Konferenzraum | null
  datum: string
  von: string
  bis: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RaumBuchungDialog({
  raum,
  datum,
  von,
  bis,
  open,
  onOpenChange,
}: RaumBuchungDialogProps) {
  const { buchungen, bucheRaum } = useLayout()
  const navigate = useNavigate()

  // Zusätzliche Belegungen aus den in dieser Sitzung angelegten Buchungen.
  const zusatzBelegungen = useMemo(
    () => buchungen.map(buchungAlsBelegung),
    [buchungen],
  )

  const [meetingtitel, setMeetingtitel] = useState("")
  const [notiz, setNotiz] = useState("")
  const [bestaetigung, setBestaetigung] = useState<Buchung | null>(null)
  const [sendet, setSendet] = useState(false)
  const [fehler, setFehler] = useState<string | null>(null)

  // Formular bei jedem Öffnen zurücksetzen (bewusste Synchronisation mit dem
  // von außen gesteuerten `open`-Zustand).
  useEffect(() => {
    if (open) {
      setMeetingtitel("")
      setNotiz("")
      setBestaetigung(null)
      setSendet(false)
      setFehler(null)
    }
  }, [open])

  if (!raum) return null

  const standort = getStandort(raum.standortId)

  const verfuegbar = istVerfuegbar(raum.id, datum, von, bis, zusatzBelegungen)

  // Belegte Zeitfenster des Raums am gewählten Datum (CLVN-011).
  const belegteZeiten = [
    ...getBelegungen(raum.id, datum),
    ...zusatzBelegungen.filter(
      (b) => b.raumId === raum.id && b.datum === datum,
    ),
  ].sort((a, b) => toMinutes(a.von) - toMinutes(b.von))

  const kannBuchen = verfuegbar && meetingtitel.trim().length > 0 && !sendet

  async function absenden() {
    if (!raum || !kannBuchen) return
    setSendet(true)
    setFehler(null)
    try {
      const buchung = await bucheRaum({
        raumId: raum.id,
        datum,
        von,
        bis,
        meetingtitel: meetingtitel.trim(),
        notiz: notiz.trim() || undefined,
      })
      setBestaetigung(buchung)
    } catch (err) {
      // Fachliche Fehler (z. B. Raum zwischenzeitlich belegt -> 409) verständlich
      // anzeigen; sonst eine generische Meldung.
      setFehler(
        err instanceof ApiError
          ? err.message
          : "Die Buchung konnte nicht gespeichert werden. Bitte versuche es erneut.",
      )
    } finally {
      setSendet(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-lg">
        {bestaetigung ? (
          // --- Buchungsbestätigung (CLVN-020) ---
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
                {raum.name}
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {standort?.name}
                </span>
              </p>
              <p className="mt-1 text-muted-foreground">
                {formatDatumLang(bestaetigung.datum)}
              </p>
              <p className="text-muted-foreground">
                {formatZeitraum(bestaetigung.von, bestaetigung.bis)}
              </p>
              <Separator className="my-3" />
              <p>
                <span className="text-muted-foreground">Meeting: </span>
                {bestaetigung.meetingtitel}
              </p>
              {bestaetigung.notiz && (
                <p className="mt-1">
                  <span className="text-muted-foreground">Notiz: </span>
                  {bestaetigung.notiz}
                </p>
              )}
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Weitere Buchung
              </Button>
              <Button className="flex-1" onClick={() => navigate("/meine-buchungen")}>
                Zu Meine Buchungen
              </Button>
            </div>
          </div>
        ) : (
          // --- Raumdetails & Buchungsformular ---
          <>
            <DialogHeader className="p-6 pb-0 text-left">
              <div className="flex items-center gap-3">
                <RaumMonogramm raum={raum} />
                <div>
                  <DialogTitle>{raum.name}</DialogTitle>
                  <DialogDescription className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {standort?.name} · {raum.etage}, Raum {raum.raumnummer}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex flex-col gap-5 p-6">
              {/* Eckdaten */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="size-4 text-muted-foreground" />
                  Bis zu {raum.kapazitaet} Personen
                </div>
                <AusstattungListe ausstattung={raum.ausstattung} />
              </div>

              <Separator />

              {/* Gewählter Zeitraum + Verfügbarkeit */}
              <div className="flex flex-col gap-3 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col gap-1 text-sm">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-4 text-muted-foreground" />
                      {formatDatumLang(datum)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-4 text-muted-foreground" />
                      {formatZeitraum(von, bis)}
                    </span>
                  </div>
                  <VerfuegbarkeitsBadge verfuegbar={verfuegbar} />
                </div>

                {belegteZeiten.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Belegt am {formatDatumLang(datum)}:{" "}
                    {belegteZeiten
                      .map((b) => formatZeitraum(b.von, b.bis).replace(" Uhr", ""))
                      .join(", ")}
                  </p>
                )}
              </div>

              {/* Buchungsformular */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="meetingtitel">
                    Meetingtitel <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="meetingtitel"
                    placeholder="z. B. Team-Sync"
                    value={meetingtitel}
                    onChange={(e) => setMeetingtitel(e.target.value)}
                    disabled={!verfuegbar}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="notiz">Buchungsnotiz (optional)</Label>
                  <Textarea
                    id="notiz"
                    placeholder="Zusätzliche Informationen zum Meeting"
                    value={notiz}
                    onChange={(e) => setNotiz(e.target.value)}
                    disabled={!verfuegbar}
                  />
                </div>
              </div>

              {!verfuegbar && (
                <p className="text-sm text-destructive">
                  Der Raum ist im gewählten Zeitraum belegt. Bitte wähle einen
                  anderen Zeitraum.
                </p>
              )}

              {fehler && (
                <p className="text-sm text-destructive" role="alert">
                  {fehler}
                </p>
              )}
            </div>

            <DialogFooter className="border-t p-4">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={sendet}
              >
                Abbrechen
              </Button>
              <Button disabled={!kannBuchen} onClick={absenden}>
                {sendet ? "Wird gesendet …" : "Buchung absenden"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
