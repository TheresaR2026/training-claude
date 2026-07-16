package de.innoq.calvin.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Eingehende Daten zum Anlegen einer Raumbuchung (CLVN-019).
 *
 * <p>
 * Einfache Feldvalidierung (Pflichtfelder, Zeit-/Datumsformat) erfolgt hier per
 * Bean-Validation. Fachliche Regeln (Raum im Zeitraum frei?) prüft der
 * {@code BookingService}.
 */
public record BuchungAnlegenRequest(

		@NotBlank(message = "Bitte einen Raum wählen") String raumId,

		@NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}", message = "Bitte ein gültiges Datum wählen") String datum,

		@NotBlank @Pattern(regexp = "([01]\\d|2[0-3]):[0-5]\\d",
				message = "Bitte eine gültige Startzeit wählen") String von,

		@NotBlank @Pattern(regexp = "([01]\\d|2[0-3]):[0-5]\\d",
				message = "Bitte eine gültige Endzeit wählen") String bis,

		@NotBlank(message = "Bitte einen Meetingtitel angeben") String meetingtitel,

		String notiz) {
}
