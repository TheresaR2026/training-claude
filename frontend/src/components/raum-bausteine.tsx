import {
  CircleCheck,
  CircleX,
  Monitor,
  Phone,
  Presentation,
  Projector,
  Video,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { Ausstattung, Konferenzraum } from "@/lib/mock-data"

// Zuordnung von Ausstattung zu einem Icon.
const AUSSTATTUNG_ICON: Record<Ausstattung, LucideIcon> = {
  Bildschirm: Monitor,
  Whiteboard: Presentation,
  Videokonferenz: Video,
  Beamer: Projector,
  Telefonkonferenz: Phone,
}

// Farbige Verlaufspaletten, die jedem Raum stabil zugeordnet werden.
const GRADIENTEN = [
  "from-teal-400 to-cyan-500",
  "from-blue-500 to-indigo-600",
  "from-amber-400 to-orange-500",
  "from-violet-500 to-fuchsia-500",
  "from-rose-400 to-pink-500",
  "from-emerald-400 to-green-500",
]

function hash(seed: string): number {
  let h = 0
  for (const zeichen of seed) h = (h * 31 + zeichen.charCodeAt(0)) >>> 0
  return h
}

/** Stabiler Farbverlauf (Tailwind-Klassen) für einen Raum. */
export function raumGradient(seed: string): string {
  return GRADIENTEN[hash(seed) % GRADIENTEN.length]
}

/** Buntes Monogramm-Kachel mit dem Anfangsbuchstaben des Raums. */
export function RaumMonogramm({
  raum,
  className,
}: {
  raum: Pick<Konferenzraum, "id" | "name">
  className?: string
}) {
  return (
    <div
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-lg font-bold text-white shadow-sm",
        raumGradient(raum.id),
        className,
      )}
      aria-hidden
    >
      {raum.name.charAt(0)}
    </div>
  )
}

/** Grüner/roter Badge für den Verfügbarkeitsstatus (CLVN-010). */
export function VerfuegbarkeitsBadge({
  verfuegbar,
  className,
}: {
  verfuegbar: boolean
  className?: string
}) {
  return verfuegbar ? (
    <Badge
      className={cn(
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400",
        className,
      )}
    >
      <CircleCheck className="size-3" />
      Verfügbar
    </Badge>
  ) : (
    <Badge variant="destructive" className={className}>
      <CircleX className="size-3" />
      Belegt
    </Badge>
  )
}

/**
 * Zeigt die Ausstattung eines Raums als Icons an. Beim Hovern (oder Fokus)
 * erscheint der Name der jeweiligen Ausstattung als Tooltip.
 */
export function AusstattungListe({
  ausstattung,
  className,
}: {
  ausstattung: Ausstattung[]
  className?: string
}) {
  return (
    <TooltipProvider delay={150}>
      <div className={cn("flex flex-wrap gap-2", className)}>
        {ausstattung.map((a) => {
          const Icon = AUSSTATTUNG_ICON[a]
          return (
            <Tooltip key={a}>
              <TooltipTrigger
                render={
                  <span
                    aria-label={a}
                    className="grid size-9 cursor-default place-items-center rounded-lg border bg-muted/40 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
                  />
                }
              >
                <Icon className="size-5" />
              </TooltipTrigger>
              <TooltipContent>{a}</TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </TooltipProvider>
  )
}
