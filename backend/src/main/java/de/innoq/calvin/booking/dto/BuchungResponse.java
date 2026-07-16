package de.innoq.calvin.booking.dto;

/**
 * Ausgehende Repräsentation einer gespeicherten Raumbuchung. Getrennt von der
 * {@code Booking}-Entity, damit die API stabil bleibt.
 */
public record BuchungResponse(String id, String raumId, String datum, String von, String bis, String meetingtitel,
		String notiz) {
}
