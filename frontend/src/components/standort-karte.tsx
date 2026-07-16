import { useState } from "react"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { getStandort, standorte } from "@/lib/mock-data"

// --- Projektion ---------------------------------------------------------
// Einfache, lineare Projektion (kein echtes Mercator) über einen
// Ausschnitt Europas. Reicht für eine grobe Karte völlig aus.
const LON_MIN = -11
const LON_MAX = 31
const LAT_MIN = 35
const LAT_MAX = 61
const SCALE = 20 // px pro Grad
const BREITE = (LON_MAX - LON_MIN) * SCALE // 840
const HOEHE = (LAT_MAX - LAT_MIN) * SCALE // 520

function projX(lon: number): number {
  return (lon - LON_MIN) * SCALE
}
function projY(lat: number): number {
  return (LAT_MAX - lat) * SCALE
}

/** Wandelt eine Liste von [lon, lat]-Punkten in einen geschlossenen SVG-Pfad. */
function pfad(punkte: [number, number][]): string {
  return linie(punkte) + " Z"
}

/** Wie {@link pfad}, aber offen – für Grenzverläufe. */
function linie(punkte: [number, number][]): string {
  return punkte
    .map(([lon, lat], i) => `${i === 0 ? "M" : "L"}${projX(lon)} ${projY(lat)}`)
    .join(" ")
}

// Grob nachgezeichnete Küstenlinie (West-, Mittel- und Südeuropa inkl.
// Skandinavien). Bewusst vereinfacht – eine rudimentäre Karte, kein Atlas.
const FESTLAND: [number, number][] = [
  [-9.3, 41.0], [-9.5, 38.7], [-9.0, 37.0], [-6.3, 36.0], [-2.0, 36.7],
  [-0.3, 38.3], [0.7, 40.5], [3.2, 41.9], [3.0, 43.0], [6.0, 43.1],
  [7.7, 43.8], [10.0, 42.5], [11.8, 42.4], [12.6, 41.2], [14.0, 40.8],
  [15.4, 40.0], [16.0, 39.0], [17.2, 40.3], [16.0, 41.9], [14.0, 42.5],
  [13.5, 44.0], [12.5, 44.8], [13.6, 45.7], [15.2, 44.2], [16.5, 43.0],
  [18.5, 42.5], [19.4, 40.5], [19.3, 39.8], [21.0, 37.0], [23.5, 37.9],
  [24.0, 40.5], [26.2, 40.0], [27.5, 40.5], [28.0, 41.2], [30.5, 43.0],
  [30.5, 46.0], [30.5, 55.0], [28.0, 57.0], [24.0, 57.5], [23.5, 59.5],
  [25.0, 60.5], [22.0, 60.5], [18.0, 60.0], [16.5, 58.0], [12.5, 56.2],
  [12.6, 55.5], [10.5, 57.5], [8.5, 55.5], [8.1, 53.5], [7.0, 53.4],
  [4.3, 52.0], [3.0, 51.3], [1.5, 50.9], [-1.5, 49.3], [-1.0, 46.2],
  [-1.7, 43.4], [-8.9, 43.7],
]

const GROSSBRITANNIEN: [number, number][] = [
  [-5.0, 50.0], [-4.2, 51.6], [-3.0, 51.4], [-3.0, 53.4], [-4.5, 54.0],
  [-5.0, 55.0], [-5.5, 56.5], [-3.0, 58.6], [-2.0, 57.5], [-1.3, 54.5],
  [0.4, 53.0], [1.6, 52.8], [1.4, 51.4], [-0.2, 50.7],
]

const IRLAND: [number, number][] = [
  [-10.2, 51.5], [-10.4, 53.4], [-9.0, 54.3], [-7.5, 55.3], [-5.9, 55.2],
  [-6.0, 53.0], [-6.4, 52.2], [-8.2, 51.6],
]

// Positionen für dekorative Wellen-Icons – bewusst nur im offenen Wasser
// (Atlantik, Nordsee, Ostsee, Mittelmeer), damit kein Land überzeichnet wird.
const WELLEN: [number, number][] = [
  // Atlantik / Biskaya
  [-9.0, 48.0], [-6.5, 45.5], [-4.5, 44.2], [-10.3, 50.5],
  // Nordsee
  [2.0, 59.0], [3.5, 56.0], [5.5, 57.5],
  // Ostsee
  [19.0, 56.5], [21.0, 58.0],
  // Mittelmeer
  [4.0, 40.0], [7.5, 39.5], [2.5, 38.0], [15.5, 37.0],
]

// Einzelne Wellenlinie (Variante „Einzel-Welle“).
const WELLE_PFAD = "M0 0 q4.5 -6 9 0 t9 0 t9 0"

// Manuelle Feinjustierung: Köln/Monheim und Zürich/Baar liegen geografisch
// fast aufeinander. Damit alle Pins klickbar und lesbar bleiben, werden sie
// leicht auseinandergezogen und ihr Label seitlich platziert.
const LAYOUT: Record<
  string,
  { dy: number; seite: "links" | "rechts" }
> = {
  hamburg: { dy: 0, seite: "rechts" },
  berlin: { dy: 0, seite: "rechts" },
  offenbach: { dy: 0, seite: "rechts" },
  muenchen: { dy: 0, seite: "rechts" },
  koeln: { dy: -8, seite: "links" },
  monheim: { dy: 9, seite: "links" },
  zuerich: { dy: -8, seite: "links" },
  baar: { dy: 9, seite: "links" },
}

function EuropaKarte({
  standortId,
  onSelect,
}: {
  standortId: string
  onSelect: (id: string) => void
}) {
  return (
    <svg
      viewBox={`0 0 ${BREITE} ${HOEHE}`}
      className="h-auto w-full rounded-lg border bg-muted/40"
      role="group"
      aria-label="Karte der INNOQ-Standorte in Europa"
    >
      {/* Wellen-Icons im Wasser – rein dekorativ, dezenter Grauton */}
      <g
        className="fill-none stroke-muted-foreground/30"
        strokeWidth={1.5}
        strokeLinecap="round"
      >
        {WELLEN.map(([lon, lat], i) => (
          <path
            key={i}
            d={WELLE_PFAD}
            transform={`translate(${projX(lon)} ${projY(lat)})`}
          />
        ))}
      </g>

      {/* Landmasse – neutrale Flächen, Farbe bleibt den Pins vorbehalten */}
      <g className="fill-card stroke-border" strokeWidth={1.5}>
        <path d={pfad(FESTLAND)} />
        <path d={pfad(GROSSBRITANNIEN)} />
        <path d={pfad(IRLAND)} />
      </g>

      {standorte.map((s) => {
        const cx = projX(s.lon)
        const cy = projY(s.lat) + (LAYOUT[s.id]?.dy ?? 0)
        const aktiv = s.id === standortId
        const rechts = (LAYOUT[s.id]?.seite ?? "rechts") === "rechts"
        const labelX = rechts ? cx + 9 : cx - 9
        return (
          <g
            key={s.id}
            role="button"
            tabIndex={0}
            aria-label={`Standort ${s.name}${aktiv ? " (ausgewählt)" : ""}`}
            aria-pressed={aktiv}
            className="group cursor-pointer outline-none [&:focus-visible_circle:last-of-type]:stroke-ring"
            onClick={() => onSelect(s.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onSelect(s.id)
              }
            }}
          >
            {/* großzügige, unsichtbare Klickfläche */}
            <circle cx={cx} cy={cy} r={16} className="fill-transparent" />
            {/* sichtbarer Pin */}
            <circle
              cx={cx}
              cy={cy}
              r={aktiv ? 6 : 4.5}
              strokeWidth={2}
              className={cn(
                "transition-all",
                aktiv
                  ? "fill-primary stroke-background"
                  : "fill-muted-foreground/40 stroke-background group-hover:fill-primary",
              )}
            />
            <text
              x={labelX}
              y={cy}
              textAnchor={rechts ? "start" : "end"}
              dominantBaseline="middle"
              className={cn(
                "pointer-events-none select-none text-[13px] font-medium transition-colors",
                aktiv ? "fill-primary" : "fill-foreground group-hover:fill-primary",
              )}
            >
              {s.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/**
 * Standort-Auswahl als Karte (CLVN – Standortwahl).
 * Der Button in der Kopfzeile öffnet einen Dialog mit einer groben
 * Europakarte, auf der alle Standorte auf einen Blick sichtbar sind.
 */
export function StandortKarte({
  standortId,
  onSelect,
}: {
  standortId: string
  onSelect: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const aktiv = getStandort(standortId)

  function waehlen(id: string) {
    onSelect(id)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" className="w-[180px] justify-start gap-2" />
        }
      >
        <MapPin className="size-4 opacity-70" />
        <span className="truncate">{aktiv?.name ?? "Standort wählen"}</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Standort wählen</DialogTitle>
          <DialogDescription>
            Alle INNOQ-Standorte auf einen Blick – tippe einen Ort auf der Karte
            an.
          </DialogDescription>
        </DialogHeader>
        <EuropaKarte standortId={standortId} onSelect={waehlen} />
      </DialogContent>
    </Dialog>
  )
}
