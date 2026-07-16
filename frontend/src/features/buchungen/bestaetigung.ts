// Aufbereitung der Buchungsbestätigung (CLVN-020).
// Reine Domänenlogik des Features "buchungen" – ohne UI, ohne Datenzugriff auf
// den Booking Service. Wandelt eine gespeicherte Buchung in die Anzeigedaten der
// Bestätigung um und löst dabei Raum- und Standortname aus der raumId auf (wie
// in der Buchungsübersicht, CLVN-023).
import { getRaum, getStandort, type Buchung } from "@/lib/mock-data"

/** Anzeigedaten der Buchungsbestätigung – alles, was die Bestätigung anzeigt. */
export interface BestaetigungsDetails {
  raumName: string
  standortName: string
  datum: string
  von: string
  bis: string
  meetingtitel: string
  /** Nur gesetzt, wenn der Mitarbeiter eine nicht-leere Notiz hinterlegt hat. */
  notiz?: string
}

/**
 * Baut aus einer gespeicherten Buchung die Anzeigedaten der Bestätigung
 * (CLVN-020). Raum- und Standortname werden über die `raumId` aufgelöst; eine
 * leere Notiz wird weggelassen. Bleibt eine `raumId` unauflösbar, werden
 * verständliche Platzhalter geliefert, statt die Anzeige zu brechen.
 */
export function bestaetigungsDetails(buchung: Buchung): BestaetigungsDetails {
  const raum = getRaum(buchung.raumId)
  const standort = raum ? getStandort(raum.standortId) : undefined
  const notiz = buchung.notiz?.trim() ? buchung.notiz : undefined

  return {
    raumName: raum?.name ?? "Unbekannter Raum",
    standortName: standort?.name ?? "Unbekannter Standort",
    datum: buchung.datum,
    von: buchung.von,
    bis: buchung.bis,
    meetingtitel: buchung.meetingtitel,
    notiz,
  }
}
