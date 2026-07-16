// Validierungs-Schema des Features "raeume" (CLVN-010).
// Definiert den Eingabe-Vertrag einer Verfügbarkeitsabfrage: einen Zeitraum aus
// Datum, Start- und Endzeit. Fehlermeldungen sind auf Deutsch (Ubiquitous
// Language). Diese Client-Validierung ersetzt nicht die spätere serverseitige
// Prüfung durch den Booking Service.
import { z } from "zod"
import { endeNachStart } from "@/features/raeume/verfuegbarkeit"

const UHRZEIT = /^([01]\d|2[0-3]):[0-5]\d$/ // "HH:MM" im 24-Stunden-Format
const ISO_DATUM = /^\d{4}-\d{2}-\d{2}$/ // "YYYY-MM-DD"

export const zeitraumSchema = z
  .object({
    datum: z.string().regex(ISO_DATUM, "Bitte ein gültiges Datum wählen"),
    von: z.string().regex(UHRZEIT, "Bitte eine gültige Startzeit wählen"),
    bis: z.string().regex(UHRZEIT, "Bitte eine gültige Endzeit wählen"),
  })
  .refine((z) => endeNachStart(z.von, z.bis), {
    message: "Die Endzeit muss nach der Startzeit liegen",
    path: ["bis"],
  })

/** Ein validierter Zeitraum für die Verfügbarkeitsprüfung. */
export type Zeitraum = z.infer<typeof zeitraumSchema>
