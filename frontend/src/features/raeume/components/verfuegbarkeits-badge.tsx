import { CircleCheck, CircleX } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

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
