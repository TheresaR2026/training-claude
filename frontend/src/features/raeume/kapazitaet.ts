// Kapazitätsfilter für Konferenzräume (CLVN-004).
// Reine Domänenlogik des Features "raeume" – ohne UI, ohne Datenzugriff.
// Bewusst klein und komponierbar gehalten, damit sich weitere Filter (z. B.
// Ausstattung, CLVN-005) auf demselben Weg kombinieren lassen.
import type { Konferenzraum } from "@/lib/mock-data"

/**
 * Liefert alle Räume, deren Kapazität mindestens `mindestKapazitaet` beträgt
 * (CLVN-004). Zu kleine Räume werden ausgeblendet; die Reihenfolge bleibt erhalten.
 */
export function raeumeMitMindestkapazitaet(
  raeume: Konferenzraum[],
  mindestKapazitaet: number,
): Konferenzraum[] {
  return raeume.filter((raum) => raum.kapazitaet >= mindestKapazitaet)
}
