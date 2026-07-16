// Aufbereitung der Buchungsübersicht (CLVN-023).
// Reine Domänenlogik des Features "buchungen" – ohne UI, ohne Datenzugriff.
// Sortiert die Buchungen chronologisch und teilt sie in anstehende und
// vergangene Buchungen. `heute` wird übergeben, weil der Prototyp kein Backend
// mit echtem Datum hat (siehe Prototyp-Scope) – so bleibt die Logik testbar.
import { type Buchung } from "@/lib/mock-data"

export interface GeteilteBuchungen {
  /** Heutige und zukünftige Buchungen, nächste zuerst. */
  anstehend: Buchung[]
  /** Vergangene Buchungen, jüngste zuerst. */
  vergangen: Buchung[]
}

/** Sortierschlüssel einer Buchung: Datum + Startzeit, alphanumerisch vergleichbar. */
function schluessel(b: Buchung): string {
  return `${b.datum} ${b.von}`
}

/**
 * Führt die vom Booking Service geladenen Buchungen mit den lokal (in dieser
 * Sitzung) angelegten zusammen: geladene zuerst, danach nur die lokalen, deren
 * `id` nicht bereits in der geladenen Liste steckt (CLVN-023).
 *
 * Verhindert, dass eine spät auflösende Erst-Ladung eine gerade angelegte
 * Buchung überschreibt (Race zwischen `bucheRaum` und dem initialen `GET`).
 */
export function mischeBuchungen(geladen: Buchung[], lokal: Buchung[]): Buchung[] {
  const geladeneIds = new Set(geladen.map((b) => b.id))
  const nurLokal = lokal.filter((b) => !geladeneIds.has(b.id))
  return [...geladen, ...nurLokal]
}

/**
 * Sortiert alle Buchungen chronologisch und teilt sie an `heute` (ISO-Datum)
 * in "anstehend" (Datum >= heute, nächste zuerst) und "vergangen"
 * (Datum < heute, jüngste zuerst) auf (CLVN-023).
 */
export function teileBuchungen(
  buchungen: Buchung[],
  heute: string,
): GeteilteBuchungen {
  const sortiert = [...buchungen].sort((a, b) =>
    schluessel(a).localeCompare(schluessel(b)),
  )
  const anstehend = sortiert.filter((b) => b.datum >= heute)
  const vergangen = sortiert.filter((b) => b.datum < heute).reverse()
  return { anstehend, vergangen }
}
