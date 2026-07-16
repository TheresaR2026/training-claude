import { apiClient } from "@/api/client"

/**
 * Fragt den Verbindungstest-Endpunkt des Booking Service (`GET /api/hello`) ab.
 * Dient dazu, eine laufende Verbindung zwischen Frontend und Backend zu prüfen.
 */
export function getHello(): Promise<string> {
  return apiClient.get<string>("/hello")
}
