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
import { AusstattungListe, RaumMonogramm } from "@/components/raum-bausteine"
import { VerfuegbarkeitsBadge } from "@/features/raeume/components/verfuegbarkeits-badge"
import { RaumBuchungDialog } from "@/components/raum-buchung-dialog"
import { useLayout } from "@/components/app-layout"
import { formatDauer } from "@/lib/format"
import { istVerfuegbar } from "@/features/raeume/verfuegbarkeit"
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
        {!zeitraum.success && (
          <p className="text-sm text-destructive">
            {zeitraum.error.issues[0]?.message}
          </p>
        )}
      </div>

      {/* Raumliste */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {raeume.map((raum) => {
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
