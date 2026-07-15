// Zentrale Mock-Daten für den Calvin-Prototyp.
// Kein Backend — alle Daten werden hier gemockt (siehe Frontend-Prototyp Scope).

export type Ausstattung =
  | "Bildschirm"
  | "Whiteboard"
  | "Videokonferenz"
  | "Beamer"
  | "Telefonkonferenz"

export interface Standort {
  id: string
  name: string
  /** Geografische Länge (für die Standort-Karte). */
  lon: number
  /** Geografische Breite (für die Standort-Karte). */
  lat: number
}

export interface Konferenzraum {
  id: string
  name: string
  standortId: string
  kapazitaet: number
  ausstattung: Ausstattung[]
  etage: string
  raumnummer: string
}

/** Ein belegtes Zeitfenster eines Konferenzraums an einem bestimmten Datum. */
export interface Belegung {
  raumId: string
  datum: string // ISO-Datum, z.B. "2026-07-14"
  von: string // "09:00"
  bis: string // "10:00"
}

export interface Buchung {
  id: string
  raumId: string
  datum: string // ISO-Datum
  von: string
  bis: string
  meetingtitel: string
  notiz?: string
}

// Die acht INNOQ-Standorte (siehe Glossar).
export const standorte: Standort[] = [
  { id: "monheim", name: "Monheim", lon: 6.89, lat: 51.09 },
  { id: "berlin", name: "Berlin", lon: 13.4, lat: 52.52 },
  { id: "hamburg", name: "Hamburg", lon: 9.99, lat: 53.55 },
  { id: "koeln", name: "Köln", lon: 6.96, lat: 50.94 },
  { id: "muenchen", name: "München", lon: 11.58, lat: 48.14 },
  { id: "zuerich", name: "Zürich", lon: 8.54, lat: 47.37 },
  { id: "baar", name: "Baar", lon: 8.53, lat: 47.2 },
  { id: "offenbach", name: "Offenbach", lon: 8.77, lat: 50.1 },
]

export const raeume: Konferenzraum[] = [
  // Köln
  {
    id: "koeln-rheinblick",
    name: "Rheinblick",
    standortId: "koeln",
    kapazitaet: 12,
    ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"],
    etage: "3. OG",
    raumnummer: "3.14",
  },
  {
    id: "koeln-dom",
    name: "Dom",
    standortId: "koeln",
    kapazitaet: 6,
    ausstattung: ["Bildschirm", "Videokonferenz"],
    etage: "2. OG",
    raumnummer: "2.08",
  },
  {
    id: "koeln-veedel",
    name: "Veedel",
    standortId: "koeln",
    kapazitaet: 4,
    ausstattung: ["Whiteboard"],
    etage: "1. OG",
    raumnummer: "1.03",
  },
  {
    id: "koeln-kranhaus",
    name: "Kranhaus",
    standortId: "koeln",
    kapazitaet: 20,
    ausstattung: ["Bildschirm", "Beamer", "Videokonferenz", "Telefonkonferenz"],
    etage: "4. OG",
    raumnummer: "4.01",
  },
  // Berlin
  {
    id: "berlin-spree",
    name: "Spree",
    standortId: "berlin",
    kapazitaet: 10,
    ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"],
    etage: "5. OG",
    raumnummer: "5.12",
  },
  {
    id: "berlin-brandenburg",
    name: "Brandenburg",
    standortId: "berlin",
    kapazitaet: 8,
    ausstattung: ["Beamer", "Whiteboard"],
    etage: "5. OG",
    raumnummer: "5.20",
  },
  {
    id: "berlin-tempelhof",
    name: "Tempelhof",
    standortId: "berlin",
    kapazitaet: 16,
    ausstattung: ["Bildschirm", "Videokonferenz", "Telefonkonferenz"],
    etage: "6. OG",
    raumnummer: "6.03",
  },
  // Hamburg
  {
    id: "hamburg-elbe",
    name: "Elbe",
    standortId: "hamburg",
    kapazitaet: 8,
    ausstattung: ["Bildschirm", "Whiteboard"],
    etage: "2. OG",
    raumnummer: "2.15",
  },
  {
    id: "hamburg-speicherstadt",
    name: "Speicherstadt",
    standortId: "hamburg",
    kapazitaet: 14,
    ausstattung: ["Bildschirm", "Beamer", "Videokonferenz"],
    etage: "3. OG",
    raumnummer: "3.07",
  },
  // München
  {
    id: "muenchen-isar",
    name: "Isar",
    standortId: "muenchen",
    kapazitaet: 10,
    ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"],
    etage: "1. OG",
    raumnummer: "1.10",
  },
  {
    id: "muenchen-viktualienmarkt",
    name: "Viktualienmarkt",
    standortId: "muenchen",
    kapazitaet: 5,
    ausstattung: ["Whiteboard"],
    etage: "1. OG",
    raumnummer: "1.11",
  },
  // Monheim
  {
    id: "monheim-rhein",
    name: "Rhein",
    standortId: "monheim",
    kapazitaet: 12,
    ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz", "Beamer"],
    etage: "EG",
    raumnummer: "0.05",
  },
  {
    id: "monheim-gaenseliesel",
    name: "Gänseliesel",
    standortId: "monheim",
    kapazitaet: 6,
    ausstattung: ["Bildschirm", "Videokonferenz"],
    etage: "1. OG",
    raumnummer: "1.02",
  },
  // Zürich
  {
    id: "zuerich-limmat",
    name: "Limmat",
    standortId: "zuerich",
    kapazitaet: 8,
    ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"],
    etage: "4. OG",
    raumnummer: "4.09",
  },
  // Baar
  {
    id: "baar-zugersee",
    name: "Zugersee",
    standortId: "baar",
    kapazitaet: 10,
    ausstattung: ["Bildschirm", "Videokonferenz"],
    etage: "2. OG",
    raumnummer: "2.04",
  },
  // Offenbach
  {
    id: "offenbach-main",
    name: "Main",
    standortId: "offenbach",
    kapazitaet: 6,
    ausstattung: ["Whiteboard", "Bildschirm"],
    etage: "3. OG",
    raumnummer: "3.02",
  },
]

// Bestehende Belegungen — dienen der Verfügbarkeitsprüfung (CLVN-010, CLVN-011).
export const belegungen: Belegung[] = [
  { raumId: "koeln-dom", datum: "2026-07-14", von: "09:00", bis: "10:30" },
  { raumId: "koeln-rheinblick", datum: "2026-07-14", von: "11:00", bis: "12:00" },
  { raumId: "koeln-rheinblick", datum: "2026-07-14", von: "14:00", bis: "15:30" },
  { raumId: "koeln-kranhaus", datum: "2026-07-14", von: "13:00", bis: "17:00" },
  { raumId: "berlin-spree", datum: "2026-07-14", von: "10:00", bis: "11:00" },
  { raumId: "hamburg-elbe", datum: "2026-07-14", von: "09:00", bis: "18:00" },
  { raumId: "muenchen-isar", datum: "2026-07-14", von: "15:00", bis: "16:00" },
]

// Eigene Buchungen des angemeldeten Mitarbeiters (Alex Berger) — für "Meine Buchungen".
export const meineBuchungen: Buchung[] = [
  {
    id: "b-1001",
    raumId: "koeln-rheinblick",
    datum: "2026-07-14",
    von: "09:00",
    bis: "10:00",
    meetingtitel: "Team-Sync",
    notiz: "Projektabschluss besprechen",
  },
  {
    id: "b-1002",
    raumId: "koeln-dom",
    datum: "2026-07-18",
    von: "13:00",
    bis: "14:00",
    meetingtitel: "1:1 mit Anna",
  },
  {
    id: "b-1003",
    raumId: "berlin-tempelhof",
    datum: "2026-07-22",
    von: "10:00",
    bis: "12:00",
    meetingtitel: "Kundenworkshop ACME",
    notiz: "Beamer und Videokonferenz vorbereiten",
  },
  {
    id: "b-0999",
    raumId: "hamburg-elbe",
    datum: "2026-07-01",
    von: "10:00",
    bis: "11:00",
    meetingtitel: "Retrospektive",
  },
]

// --- Hilfsfunktionen ---

export function getStandort(id: string): Standort | undefined {
  return standorte.find((s) => s.id === id)
}

export function getRaum(id: string): Konferenzraum | undefined {
  return raeume.find((r) => r.id === id)
}

export function getRaeumeByStandort(standortId: string): Konferenzraum[] {
  return raeume.filter((r) => r.standortId === standortId)
}

export function getBelegungen(raumId: string, datum: string): Belegung[] {
  return belegungen.filter((b) => b.raumId === raumId && b.datum === datum)
}

/** Wandelt "09:30" in Minuten seit Mitternacht um. */
export function toMinutes(zeit: string): number {
  const [h, m] = zeit.split(":").map(Number)
  return h * 60 + m
}

/** Wandelt Minuten seit Mitternacht in "09:30" um. */
export function minutenZuZeit(minuten: number): string {
  const h = Math.floor(minuten / 60)
  const m = minuten % 60
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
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
  if (toMinutes(bis) <= toMinutes(von)) return false // ungültiger Zeitraum
  const relevante = [...belegungen, ...zusaetzlicheBelegungen].filter(
    (b) => b.raumId === raumId && b.datum === datum,
  )
  return !relevante.some((b) => zeitraeumeUeberlappen(von, bis, b.von, b.bis))
}

/**
 * Auswählbare Zeitslots im Halbstundentakt (06:00–23:30).
 * Der weite Bereich erlaubt frühe wie späte Buchungen und lässt den
 * tageszeitabhängigen Hintergrund vom Morgenlicht bis zur Nacht durchlaufen.
 */
export const zeitSlots: string[] = (() => {
  const slots: string[] = []
  for (let h = 6; h <= 23; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`)
    slots.push(`${String(h).padStart(2, "0")}:30`)
  }
  return slots
})()
