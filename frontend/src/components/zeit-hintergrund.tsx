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
 * Tageslicht: eine warme Lichtquelle, die morgens von rechts kommt und im
 * Laufe des Tages im Bogen nach links wandert (wie die Sonne am Himmel).
 * `t` läuft von 0 (früher Morgen, rechts) bis 1 (Abend, links).
 */
function TagLicht({ t }: { t: number }) {
  const x = 88 - t * 76 // 88 % (rechts) -> 12 % (links)
  const naehe = 1 - Math.abs(2 * t - 1) // 0 an den Rändern, 1 mittags
  const y = 58 - naehe * 46 // tief (58 %) am Morgen/Abend, hoch (12 %) mittags
  const hue = 45 + naehe * 40 // orange (45) -> goldgelb (85) zur Mittagszeit
  const chroma = 0.14 - naehe * 0.06

  const kern = `oklch(0.96 ${chroma} ${hue})`
  const schein = `oklch(0.9 ${chroma} ${hue})`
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

/** Nachthimmel: dezentes Dunkelblau mit ein paar funkelnden Sternen. */
function NachtHimmel() {
  const sterne = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 1 + Math.random() * 1.6,
        delay: Math.random() * 3.5,
        dauer: 2.5 + Math.random() * 3,
      })),
    [],
  )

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
