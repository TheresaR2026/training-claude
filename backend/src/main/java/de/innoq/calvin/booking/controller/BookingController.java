package de.innoq.calvin.booking.controller;

import de.innoq.calvin.booking.dto.BuchungAnlegenRequest;
import de.innoq.calvin.booking.dto.BuchungResponse;
import de.innoq.calvin.booking.service.BookingService;
import jakarta.validation.Valid;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST-Endpunkte für Raumbuchungen.
 */
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

	private final BookingService service;

	public BookingController(BookingService service) {
		this.service = service;
	}

	/** Listet alle Raumbuchungen des Mitarbeiters auf (CLVN-023). */
	@GetMapping
	public List<BuchungResponse> alle() {
		return this.service.alleBuchungen();
	}

	/** Legt eine neue Raumbuchung an (CLVN-019). */
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public BuchungResponse anlegen(@Valid @RequestBody BuchungAnlegenRequest req) {
		return this.service.anlegen(req);
	}

}
