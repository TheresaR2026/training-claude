import { useMemo } from "react"
import { toMinutes } from "@/lib/mock-data"

// Tagfenster: außerhalb davon ist "Nacht".
const TAG_START = 6 * 60 // 06:00
const TAG_ENDE = 20 * 60 // 20:00

/** Ob die gewählte Uhrzeit in die Nacht fällt (steuert auch den Dark-Mode). */
export function istNachtStunde(zeit: string): boolean {
  const minuten = toMinutes(zeit)
  return minuten < TAG_START || minuten >= TAG_ENDE
}

/**
 * Farbe der Sonne über den Tag: interpoliert `t` (0 = Morgen, 0.5 = Mittag,
 * 1 = Abend) zwischen drei Stützfarben in OKLCH – weiches Morgenorange,
 * helle goldene Mittagssonne und tiefes Abendrot. Rückgabe: [L, C, H].
 */
function sonnenFarbe(t: number): [number, number, number] {
  const morgen: [number, number, number] = [0.92, 0.11, 42] // pfirsichfarbener Sonnenaufgang
  const mittag: [number, number, number] = [0.97, 0.085, 92] // helle, goldgelbe Mittagssonne
  const abend: [number, number, number] = [0.85, 0.17, 27] // tiefes Orangerot am Abend

  const [von, bis, lokal] =
    t < 0.5 ? [morgen, mittag, t / 0.5] : [mittag, abend, (t - 0.5) / 0.5]

  return [
    von[0] + (bis[0] - von[0]) * lokal,
    von[1] + (bis[1] - von[1]) * lokal,
    von[2] + (bis[2] - von[2]) * lokal,
  ]
}

/**
 * Tageslicht: eine warme Lichtquelle, die morgens von rechts kommt und im
 * Laufe des Tages im Bogen nach links wandert (wie die Sonne am Himmel).
 * `t` läuft von 0 (früher Morgen, rechts) bis 1 (Abend, links).
 */
function TagLicht({ t }: { t: number }) {
  const x = 88 - t * 76 // 88 % (rechts) -> 12 % (links)
  const naehe = 1 - Math.abs(2 * t - 1) // 0 an den Rändern, 1 mittags
  const y = 58 - naehe * 46 // tief (58 %) am Morgen/Abend, hoch (12 %) mittags

  const [l, c, h] = sonnenFarbe(t)
  const kern = `oklch(${l} ${c} ${h})`
  const schein = `oklch(${l - 0.06} ${c} ${h})`
  const gemeinsam =
    "absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000 ease-in-out"

  return (
    <>
      {/* weicher Lichtschein */}
      <div
        className={`${gemeinsam} size-[80vw] opacity-50 blur-[120px]`}
        style={{ left: `${x}%`, top: `${y}%`, background: schein }}
      />
      {/* hellerer Kern */}
      <div
        className={`${gemeinsam} size-[30vw] opacity-70 blur-[70px]`}
        style={{ left: `${x}%`, top: `${y}%`, background: kern }}
      />
    </>
  )
}

// Erzeugt die zufälligen Sterne. Bewusst unrein (Math.random) und daher
// außerhalb der Render-Funktion – eine pro Mount stabile Verteilung genügt.
function erzeugeSterne() {
  return Array.from({ length: 48 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: 1 + Math.random() * 1.6,
    delay: Math.random() * 3.5,
    dauer: 2.5 + Math.random() * 3,
  }))
}

/** Nachthimmel: dezentes Dunkelblau mit ein paar funkelnden Sternen. */
function NachtHimmel() {
  const sterne = useMemo(() => erzeugeSterne(), [])

  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.28_0.05_255)] to-[oklch(0.17_0.04_262)]" />
      {sterne.map((s) => (
        <span
          key={s.id}
          className="animate-stern-blinken absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dauer}s`,
          }}
        />
      ))}
    </>
  )
}

/**
 * Hintergrund, der sich nach der gewählten Uhrzeit richtet:
 * warmes, wanderndes Tageslicht bzw. ein sternenklarer Nachthimmel.
 */
export function ZeitHintergrund({ zeit }: { zeit: string }) {
  const minuten = toMinutes(zeit)
  const istNacht = istNachtStunde(zeit)
  const t = Math.min(
    1,
    Math.max(0, (minuten - TAG_START) / (TAG_ENDE - TAG_START)),
  )

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {istNacht ? <NachtHimmel /> : <TagLicht t={t} />}
    </div>
  )
}
