package de.innoq.calvin.booking.service;

import de.innoq.calvin.booking.dto.BuchungAnlegenRequest;
import de.innoq.calvin.booking.dto.BuchungResponse;
import de.innoq.calvin.booking.model.Booking;
import de.innoq.calvin.booking.repository.BookingRepository;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

/**
 * Fachlicher Test der Buchungslogik (CLVN-019) gegen die echte H2-Datenbank – ergänzt den
 * End-to-End-Controllertest um die Service-Ebene.
 */
@SpringBootTest
@Transactional
@ActiveProfiles("test")
class BookingServiceTest {

	@Autowired
	private BookingService service;

	@Autowired
	private BookingRepository repository;

	@Test
	void speichertEineGueltigeBuchung() {
		BuchungResponse antwort = this.service.anlegen(
				new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Team-Sync", "Kurzes Sync"));

		assertThat(antwort.id()).isNotBlank();
		assertThat(antwort.raumId()).isEqualTo("koeln-veedel");
		assertThat(this.repository.findByRaumIdAndDatum("koeln-veedel", "2026-07-20")).hasSize(1);
	}

	@Test
	void weistUeberlappendeBuchungAb() {
		this.service.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst", null));

		assertThatExceptionOfType(RoomAlreadyBookedException.class).isThrownBy(() -> this.service
			.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:30", "10:30", "Zweit", null)));
	}

	@Test
	void erlaubtDirektAngrenzendeBuchung() {
		this.service.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst", null));

		BuchungResponse angrenzend = this.service
			.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "10:00", "11:00", "Danach", null));

		assertThat(angrenzend.id()).isNotBlank();
		assertThat(this.repository.findByRaumIdAndDatum("koeln-veedel", "2026-07-20")).hasSize(2);
	}

	@Test
	void erlaubtGleichenZeitraumInAnderemRaum() {
		this.service.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst", null));

		BuchungResponse andererRaum = this.service
			.anlegen(new BuchungAnlegenRequest("koeln-dom", "2026-07-20", "09:00", "10:00", "Parallel", null));

		assertThat(andererRaum.raumId()).isEqualTo("koeln-dom");
	}

	@Test
	void derDatenbankConstraintVerhindertExaktGleichenSlot() {
		// Absicherung des Race-Fensters der fachlichen Prüfung (QS-2): der
		// Unique-Constraint muss einen exakt gleichen Slot auch dann abweisen, wenn
		// er die fachliche Prüfung umgeht.
		this.repository.saveAndFlush(new Booking("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst", null));

		assertThatExceptionOfType(DataIntegrityViolationException.class).isThrownBy(() -> this.repository
			.saveAndFlush(new Booking("koeln-veedel", "2026-07-20", "09:00", "10:00", "Zweit", null)));
	}

	@Test
	void weistEndeVorOderGleichStartAb() {
		assertThatIllegalArgumentException().isThrownBy(() -> this.service
			.anlegen(new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "10:00", "10:00", "Null-Dauer", null)));
	}

}
