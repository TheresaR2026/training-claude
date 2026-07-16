// Formatierungs-Hilfen für die deutsche UI.

const wochentage = [
  "Sonntag",
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
]

/**
 * Liefert ein Datum als ISO-Datum "yyyy-mm-dd" (lokale Zeitzone). Ohne Argument
 * das heutige Datum – dient der Trennung anstehender von vergangenen Buchungen
 * (CLVN-023). Als Argument überschreibbar, damit die Logik testbar bleibt.
 */
export function heuteIso(datum: Date = new Date()): string {
  const jahr = datum.getFullYear()
  const monat = String(datum.getMonth() + 1).padStart(2, "0")
  const tag = String(datum.getDate()).padStart(2, "0")
  return `${jahr}-${monat}-${tag}`
}

/** "2026-07-14" -> "14.07.2026" */
export function formatDatum(iso: string): string {
  const [jahr, monat, tag] = iso.split("-")
  return `${tag}.${monat}.${jahr}`
}

/** "2026-07-14" -> "Dienstag, 14.07.2026" */
export function formatDatumLang(iso: string): string {
  const [jahr, monat, tag] = iso.split("-").map(Number)
  const wochentag = wochentage[new Date(jahr, monat - 1, tag).getDay()]
  return `${wochentag}, ${formatDatum(iso)}`
}

/** ("09:00", "10:30") -> "09:00 – 10:30 Uhr" */
export function formatZeitraum(von: string, bis: string): string {
  return `${von} – ${bis} Uhr`
}

/** 90 -> "1,5 Std", 30 -> "30 Min", 120 -> "2 Std" */
export function formatDauer(minuten: number): string {
  const stunden = Math.floor(minuten / 60)
  const rest = minuten % 60
  if (stunden === 0) return `${rest} Min`
  if (rest === 0) return `${stunden} Std`
  if (rest === 30) return `${stunden},5 Std`
  return `${stunden} Std ${rest} Min`
}
