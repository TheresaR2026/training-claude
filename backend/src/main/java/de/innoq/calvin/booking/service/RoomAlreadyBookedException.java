package de.innoq.calvin.booking.service;

/**
 * Fachlicher Fehler: der Raum ist im gewünschten Zeitraum bereits belegt. Wird zentral
 * auf {@code 409 Conflict} abgebildet (QS-2).
 */
public class RoomAlreadyBookedException extends RuntimeException {

	public RoomAlreadyBookedException(String message) {
		super(message);
	}

}
