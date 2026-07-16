package de.innoq.calvin.booking.dto;

/**
 * Einheitlicher Fehler-Body der API. Wird zentral im {@code GlobalExceptionHandler}
 * erzeugt; das Frontend liest die {@code message} zur Anzeige aus.
 */
public record ErrorResponse(String error, String message) {
}
