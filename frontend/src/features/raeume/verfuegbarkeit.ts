// Verfügbarkeitsprüfung für Konferenzräume (CLVN-010).
// Reine Domänenlogik des Features "raeume" – ohne UI, ohne Datenzugriff.
// Die Belegungsdaten stammen aus der querschnittlichen Mock-Datenschicht
// (siehe Prototyp-Scope); der Zeit-Helfer `toMinutes` ebenfalls.
import { belegungen, toMinutes, type Belegung } from "@/lib/mock-data"

/**
 * Prüft, ob ein Zeitraum gültig ist: die Endzeit muss nach der Startzeit
 * liegen (CLVN-010). Einzige Quelle dieser Regel – Schema und UI bauen darauf auf.
 */
export function endeNachStart(von: string, bis: string): boolean {
  return toMinutes(bis) > toMinutes(von)
}

/** Prüft, ob sich zwei Zeiträume überschneiden. */
export function zeitraeumeUeberlappen(
  aVon: string,
  aBis: string,
  bVon: string,
  bBis: string,
): boolean {
  return toMinutes(aVon) < toMinutes(bBis) && toMinutes(aBis) > toMinutes(bVon)
}

/**
 * Prüft, ob ein Raum im gewünschten Zeitraum verfügbar ist (CLVN-010).
 * Berücksichtigt die vorhandenen Belegungen; zusätzliche Buchungen aus der
 * laufenden Sitzung können über `zusaetzlicheBelegungen` ergänzt werden.
 */
export function istVerfuegbar(
  raumId: string,
  datum: string,
  von: string,
  bis: string,
  zusaetzlicheBelegungen: Belegung[] = [],
): boolean {
  if (!endeNachStart(von, bis)) return false // ungültiger Zeitraum
  const relevante = [...belegungen, ...zusaetzlicheBelegungen].filter(
    (b) => b.raumId === raumId && b.datum === datum,
  )
  return !relevante.some((b) => zeitraeumeUeberlappen(von, bis, b.von, b.bis))
}
