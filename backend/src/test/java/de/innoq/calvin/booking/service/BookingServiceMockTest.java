package de.innoq.calvin.booking.service;

import java.util.List;

import de.innoq.calvin.booking.dto.BuchungAnlegenRequest;
import de.innoq.calvin.booking.model.Booking;
import de.innoq.calvin.booking.repository.BookingRepository;
import org.junit.jupiter.api.Test;

import org.springframework.dao.DataIntegrityViolationException;

import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Isolierter Unit-Test der Fehlerübersetzung im {@link BookingService}: Schlägt der
 * eindeutige DB-Constraint erst beim Speichern zu (Race-Fenster der fachlichen Prüfung),
 * muss das in eine {@link RoomAlreadyBookedException} übersetzt werden – die Grundlage
 * für die 409-Antwort (QS-2). Über einen echten Integrationstest ist dieser Pfad nicht
 * erreichbar, da die fachliche Überlappungsprüfung einen exakt gleichen Slot bereits vor
 * dem {@code save()} abfängt.
 */
class BookingServiceMockTest {

	@Test
	void uebersetztConstraintVerletzungBeimSpeichernInRoomAlreadyBooked() {
		BookingRepository repository = mock(BookingRepository.class);
		when(repository.findByRaumIdAndDatum(anyString(), anyString())).thenReturn(List.of());
		when(repository.save(any(Booking.class))).thenThrow(new DataIntegrityViolationException("uk_buchung_slot"));

		BookingService service = new BookingService(repository);

		assertThatExceptionOfType(RoomAlreadyBookedException.class).isThrownBy(() -> service
			.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Team-Sync", null)));
	}

}
