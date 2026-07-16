package de.innoq.calvin.booking.service;

import de.innoq.calvin.booking.dto.BuchungAnlegenRequest;
import de.innoq.calvin.booking.dto.BuchungResponse;
import de.innoq.calvin.booking.model.Booking;
import de.innoq.calvin.booking.repository.BookingRepository;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Geschäftslogik rund um Raumbuchungen (CLVN-019).
 *
 * <p>
 * Doppelbuchungen werden zweistufig verhindert (QS-2):
 * <ul>
 * <li>Eine fachliche Überlappungsprüfung weist kollidierende Zeiträume – auch teilweise
 * Überlappungen – vorab ab.</li>
 * <li>Der eindeutige DB-Constraint {@code (raum_id, datum, von, bis)} macht eine Buchung
 * desselben Slots auch unter gleichzeitigen Anfragen physisch unmöglich und fängt so das
 * Check-then-act-Fenster der fachlichen Prüfung ab.</li>
 * </ul>
 * Beide Fälle enden in einer {@link RoomAlreadyBookedException}. Bewusste
 * Prototyp-Abwägung: Nur exakt gleiche Slots sind durch den Constraint gegen Races
 * abgesichert; rein teilweise Überlappungen verlässt sich allein auf die fachliche
 * Prüfung.
 */
@Service
public class BookingService {

	private final BookingRepository repository;

	public BookingService(BookingRepository repository) {
		this.repository = repository;
	}

	/**
	 * Liefert alle gespeicherten Raumbuchungen chronologisch (Datum, dann Startzeit),
	 * damit die Reihenfolge stabil und nicht von der DB-Query abhängig ist (CLVN-023).
	 * Prototyp-Scope: es gibt kein Nutzerkonzept, daher gehören alle Buchungen dem
	 * angemeldeten Mitarbeiter.
	 */
	@Transactional(readOnly = true)
	public List<BuchungResponse> alleBuchungen() {
		return this.repository.findAll(Sort.by("datum", "von")).stream().map(BookingService::toResponse).toList();
	}

	@Transactional
	public BuchungResponse anlegen(BuchungAnlegenRequest req) {
		if (toMinutes(req.bis()) <= toMinutes(req.von())) {
			throw new IllegalArgumentException("Die Endzeit muss nach der Startzeit liegen");
		}

		boolean belegt = this.repository.findByRaumIdAndDatum(req.raumId(), req.datum())
			.stream()
			.anyMatch((b) -> ueberlappt(req.von(), req.bis(), b.getVon(), b.getBis()));
		if (belegt) {
			throw new RoomAlreadyBookedException("Der Raum ist im gewählten Zeitraum bereits belegt");
		}

		try {
			Booking gespeichert = this.repository
				.save(new Booking(req.raumId(), req.datum(), req.von(), req.bis(), req.meetingtitel(), req.notiz()));
			return toResponse(gespeichert);
		}
		catch (DataIntegrityViolationException ex) {
			// Zweite, gleichzeitige Buchung desselben Slots – vom DB-Constraint
			// abgewiesen.
			throw new RoomAlreadyBookedException("Der Raum ist im gewählten Zeitraum bereits belegt");
		}
	}

	private static BuchungResponse toResponse(Booking b) {
		return new BuchungResponse(String.valueOf(b.getId()), b.getRaumId(), b.getDatum(), b.getVon(), b.getBis(),
				b.getMeetingtitel(), b.getNotiz());
	}

	/**
	 * Zwei Zeiträume überlappen, wenn Start vor fremdem Ende und Ende nach fremdem Start
	 * liegt.
	 */
	private static boolean ueberlappt(String aVon, String aBis, String bVon, String bBis) {
		return toMinutes(aVon) < toMinutes(bBis) && toMinutes(aBis) > toMinutes(bVon);
	}

	/** Wandelt "09:30" in Minuten seit Mitternacht um. */
	private static int toMinutes(String zeit) {
		String[] teile = zeit.split(":");
		return Integer.parseInt(teile[0]) * 60 + Integer.parseInt(teile[1]);
	}

}
