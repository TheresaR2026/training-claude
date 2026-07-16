import { apiClient } from "@/api/client"
import type { Buchung } from "@/lib/mock-data"

/** Eingaben für eine neue Raumbuchung – eine Buchung ohne die serverseitig
 * vergebene ID. */
export type NeueBuchung = Omit<Buchung, "id">

// Request-/Response-Form des Booking Service. Solange keine OpenAPI-Typen
// generiert werden (siehe api-dtos.md), spiegeln wir hier die DTO-Felder des
// Backends – sie sind deckungsgleich mit dem Domänenmodell `Buchung`.

/**
 * Legt eine Raumbuchung am Booking Service an (`POST /api/bookings`, CLVN-019).
 * Wirft bei einem belegten Zeitraum einen `ApiError` mit Status 409.
 */
export function createBooking(neu: NeueBuchung): Promise<Buchung> {
  return apiClient.post<Buchung>("/bookings", neu)
}

/**
 * Lädt alle Raumbuchungen des Mitarbeiters vom Booking Service
 * (`GET /api/bookings`, CLVN-023).
 */
export function getBookings(): Promise<Buchung[]> {
  return apiClient.get<Buchung[]>("/bookings")
}
