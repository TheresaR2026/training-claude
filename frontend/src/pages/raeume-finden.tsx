import { useMemo, useState } from "react"
import { Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { AusstattungListe, RaumMonogramm } from "@/components/raum-bausteine"
import { VerfuegbarkeitsBadge } from "@/features/raeume/components/verfuegbarkeits-badge"
import { RaumBuchungDialog } from "@/components/raum-buchung-dialog"
import { useLayout } from "@/components/app-layout"
import { formatDauer } from "@/lib/format"
import { istVerfuegbar } from "@/features/raeume/verfuegbarkeit"
import { raeumeMitMindestkapazitaet } from "@/features/raeume/kapazitaet"
import { zeitraumSchema } from "@/features/raeume/schema"
import {
  buchungAlsBelegung,
  getRaeumeByStandort,
  getStandort,
  minutenZuZeit,
  toMinutes,
  zeitSlots,
  type Konferenzraum,
} from "@/lib/mock-data"

// Auswählbare Meetingdauern in Minuten.
const DAUER_OPTIONEN = [30, 60, 90, 120, 180, 240]
// Letzter buchbarer Zeitpunkt (Ende des Slot-Rasters).
const MAX_MINUTE = toMinutes(zeitSlots[zeitSlots.length - 1])

// Der Slider kann grundsätzlich mehrere Werte tragen; unser Kapazitätsfilter
// nutzt nur einen. Vereinheitlicht das Auspacken für beide Slider-Callbacks.
const ersterWert = (wert: number | readonly number[]) =>
  Array.isArray(wert) ? wert[0] : (wert as number)

export function RaeumeFindenPage() {
  const { standortId, buchungen, zeit: von, setZeit: setVon } = useLayout()
  const standort = getStandort(standortId)

  const [datum, setDatum] = useState("2026-07-14")
  const [bis, setBis] = useState("10:00")

  const [gewaehlterRaum, setGewaehlterRaum] = useState<Konferenzraum | null>(null)
  const [dialogOffen, setDialogOffen] = useState(false)

  const zusatzBelegungen = useMemo(
    () => buchungen.map(buchungAlsBelegung),
    [buchungen],
  )

  const raeume = getRaeumeByStandort(standortId)

  // Kapazitätsbereich für den Filter aus den Räumen des Standorts ableiten
  // (kleinster bis größter Raum). Bei standortlosem Zustand: 0. Abhängigkeit ist
  // standortId, da getRaeumeByStandort bei jedem Render eine neue Liste liefert.
  const [minKap, maxKap] = useMemo(() => {
    if (raeume.length === 0) return [0, 0]
    const kapazitaeten = raeume.map((r) => r.kapazitaet)
    return [Math.min(...kapazitaeten), Math.max(...kapazitaeten)]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standortId])

  // Angewendete Mindestkapazität (CLVN-004). Bestimmt die sichtbare Raumliste
  // und wird erst beim Loslassen des Sliders aktualisiert (onValueCommitted),
  // damit die Liste nicht bei jeder Zwischenposition während des Ziehens neu
  // filtert. Startet beim kleinsten Raum, sodass zunächst alle Räume sichtbar sind.
  const [minKapazitaet, setMinKapazitaet] = useState(minKap)
  // Live-Anzeigewert des Sliders: folgt dem Ziehen sofort (Thumb + Label),
  // ohne die Liste zu filtern. Beim Loslassen ziehen beide Werte gleich.
  const [schieberWert, setSchieberWert] = useState(minKap)
  // Standort-Wechsel ändert den Bereich – Auswahl beim Rendern auf das neue
  // Minimum zurücksetzen (statt via Effekt, siehe React "You Might Not Need an Effect").
  const [vorigerStandort, setVorigerStandort] = useState(standortId)
  if (standortId !== vorigerStandort) {
    setVorigerStandort(standortId)
    setMinKapazitaet(minKap)
    setSchieberWert(minKap)
  }

  // Filter zurücksetzen: angewendeten und Live-Wert gemeinsam auf das Minimum.
  function kapazitaetZuruecksetzen() {
    setMinKapazitaet(minKap)
    setSchieberWert(minKap)
  }

  const sichtbareRaeume = raeumeMitMindestkapazitaet(raeume, minKapazitaet)
  const kapazitaetsfilterAktiv = minKapazitaet > minKap

  // Eingabe-Validierung über das Feature-Schema (Ubiquitous Language).
  const zeitraum = zeitraumSchema.safeParse({ datum, von, bis })
  const zeitraumGueltig = zeitraum.success

  // Dauer ergibt sich aus Von/Bis; die Auswahl hält alle drei Werte synchron.
  const dauer = toMinutes(bis) - toMinutes(von)
  const dauerOptionen = Array.from(
    new Set(dauer > 0 ? [...DAUER_OPTIONEN, dauer] : DAUER_OPTIONEN),
  ).sort((a, b) => a - b)

  // Startzeit ändern – Dauer beibehalten, Endzeit nachziehen.
  function vonAendern(neuVon: string) {
    setVon(neuVon)
    const laenge = dauer > 0 ? dauer : 60
    setBis(minutenZuZeit(Math.min(toMinutes(neuVon) + laenge, MAX_MINUTE)))
  }

  // Dauer ändern – Endzeit aus Von + Dauer berechnen.
  function dauerAendern(neueDauer: number) {
    setBis(minutenZuZeit(Math.min(toMinutes(von) + neueDauer, MAX_MINUTE)))
  }

  function raumWaehlen(raum: Konferenzraum) {
    setGewaehlterRaum(raum)
    setDialogOffen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Räume finden</h1>
        <p className="text-muted-foreground">
          Verfügbare Konferenzräume in {standort?.name}
        </p>
      </div>

      {/* Datum- und Zeitraum-Auswahl */}
      <div className="flex flex-wrap items-end gap-4 rounded-xl border bg-gradient-to-br from-card to-primary/5 p-4 shadow-sm">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="datum">Datum</Label>
          <Input
            id="datum"
            type="date"
            value={datum}
            onChange={(e) => setDatum(e.target.value)}
            className="w-[170px]"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Von</Label>
          <Select value={von} onValueChange={(v) => v && vonAendern(v)}>
            <SelectTrigger className="w-[110px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {zeitSlots.map((z) => (
                <SelectItem key={z} value={z}>
                  {z}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Dauer</Label>
          <Select
            value={dauer > 0 ? String(dauer) : ""}
            onValueChange={(v) => v && dauerAendern(Number(v))}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Dauer">
                {(value: string) => (value ? formatDauer(Number(value)) : "Dauer")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {dauerOptionen.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {formatDauer(d)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Bis</Label>
          <Select value={bis} onValueChange={(v) => v && setBis(v)}>
            <SelectTrigger className="w-[110px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {zeitSlots.map((z) => (
                <SelectItem key={z} value={z}>
                  {z}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {maxKap > minKap && (
          <div className="flex flex-col gap-1.5">
            <Label>
              Mind. Kapazität:{" "}
              {/* Feste Breite + tabular-nums: der einstellige→zweistellige
                  Wechsel (z. B. 4 → 20) darf nichts danach verschieben. */}
              <span className="inline-block min-w-[2ch] tabular-nums">
                {schieberWert}
              </span>{" "}
              Personen
            </Label>
            <div className="flex items-center gap-3">
              <Users className="size-4 shrink-0 text-muted-foreground" />
              <Slider
                aria-label="Mindestkapazität"
                min={minKap}
                max={maxKap}
                step={1}
                value={[schieberWert]}
                // Während des Ziehens nur den Live-Wert nachführen …
                onValueChange={(wert) => setSchieberWert(ersterWert(wert))}
                // … und erst beim Loslassen den Filter anwenden.
                onValueCommitted={(wert) => setMinKapazitaet(ersterWert(wert))}
                className="w-[160px]"
              />
              <Button
                variant="ghost"
                size="sm"
                disabled={!kapazitaetsfilterAktiv}
                onClick={kapazitaetZuruecksetzen}
              >
                Zurücksetzen
              </Button>
            </div>
          </div>
        )}
        {!zeitraum.success && (
          <p className="w-full text-sm text-destructive">
            {zeitraum.error.issues[0]?.message}
          </p>
        )}
      </div>

      {/* Raumliste */}
      {sichtbareRaeume.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          Keine Räume mit mindestens {minKapazitaet} Personen an diesem Standort.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sichtbareRaeume.map((raum) => {
          const verfuegbar =
            zeitraumGueltig &&
            istVerfuegbar(raum.id, datum, von, bis, zusatzBelegungen)
          return (
            <Card
              key={raum.id}
              className="flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:ring-1 hover:ring-primary/30"
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <RaumMonogramm raum={raum} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{raum.name}</CardTitle>
                      <VerfuegbarkeitsBadge verfuegbar={verfuegbar} />
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Users className="size-4" />
                      Bis zu {raum.kapazitaet} Personen
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <AusstattungListe ausstattung={raum.ausstattung} />
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={verfuegbar ? "default" : "outline"}
                  onClick={() => raumWaehlen(raum)}
                >
                  Details & buchen
                </Button>
              </CardFooter>
            </Card>
            )
          })}
        </div>
      )}

      <RaumBuchungDialog
        raum={gewaehlterRaum}
        datum={datum}
        von={von}
        bis={bis}
        open={dialogOffen}
        onOpenChange={setDialogOffen}
      />
    </div>
  )
}
