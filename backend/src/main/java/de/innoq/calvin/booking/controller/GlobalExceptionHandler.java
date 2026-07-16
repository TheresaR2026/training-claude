package de.innoq.calvin.booking.controller;

import de.innoq.calvin.booking.dto.ErrorResponse;
import de.innoq.calvin.booking.service.RoomAlreadyBookedException;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Zentrale Fehlerbehandlung: übersetzt Exceptions in einheitliche JSON-Antworten mit
 * passendem HTTP-Status. Controller bleiben dadurch schlank.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(RoomAlreadyBookedException.class)
	@ResponseStatus(HttpStatus.CONFLICT)
	public ErrorResponse handleRoomAlreadyBooked(RoomAlreadyBookedException ex) {
		return new ErrorResponse("ROOM_ALREADY_BOOKED", ex.getMessage());
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	@ResponseStatus(HttpStatus.BAD_REQUEST)
	public ErrorResponse handleValidation(MethodArgumentNotValidException ex) {
		String message = ex.getBindingResult()
			.getFieldErrors()
			.stream()
			.findFirst()
			.map((error) -> error.getDefaultMessage())
			.orElse("Ungültige Eingabe");
		return new ErrorResponse("VALIDATION_ERROR", message);
	}

	@ExceptionHandler(IllegalArgumentException.class)
	@ResponseStatus(HttpStatus.BAD_REQUEST)
	public ErrorResponse handleIllegalArgument(IllegalArgumentException ex) {
		return new ErrorResponse("VALIDATION_ERROR", ex.getMessage());
	}

}
