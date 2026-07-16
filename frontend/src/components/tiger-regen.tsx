import { useMemo } from "react"

const EMOJIS = ["🐯", "🐅", "🎉", "✨"]

// Erzeugt die zufälligen Regen-Teilchen. Bewusst unrein (Math.random) und daher
// außerhalb der Render-Funktion – für ein rein dekoratives Easter Egg genügt
// eine pro Mount stabile Zufallsverteilung (via useMemo).
function erzeugeTeilchen() {
  return Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.9,
    dauer: 2.5 + Math.random() * 2.5,
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    groesse: 1.4 + Math.random() * 1.6,
  }))
}

/**
 * Easter Egg: Ein Regen aus Tigern (Hommage an Calvin & Hobbes),
 * der kurz über den Bildschirm fällt. Rein dekorativ, nicht klickbar.
 */
export function TigerRegen() {
  const teilchen = useMemo(() => erzeugeTeilchen(), [])

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {teilchen.map((t) => (
        <span
          key={t.id}
          className="animate-calvin-fall absolute top-0"
          style={{
            left: `${t.left}%`,
            fontSize: `${t.groesse}rem`,
            animationDelay: `${t.delay}s`,
            animationDuration: `${t.dauer}s`,
          }}
        >
          {t.emoji}
        </span>
      ))}
      <div className="animate-calvin-pop absolute top-1/2 left-1/2 rounded-3xl bg-gradient-to-br from-primary to-secondary px-8 py-5 text-center text-primary-foreground shadow-xl">
        <p className="text-2xl font-bold">🐯 Hobbes sagt Hallo!</p>
        <p className="mt-1 text-sm opacity-90">
          Calvin wünscht dir ein großartiges Meeting.
        </p>
      </div>
    </div>
  )
}
