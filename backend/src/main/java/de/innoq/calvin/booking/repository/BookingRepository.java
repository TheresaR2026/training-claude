package de.innoq.calvin.booking.repository;

import java.util.List;

import de.innoq.calvin.booking.model.Booking;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Datenzugriff auf {@link Booking}-Entities (Spring Data JPA).
 */
public interface BookingRepository extends JpaRepository<Booking, Long> {

	/**
	 * Liefert alle Buchungen eines Raums an einem Datum – Basis der Überlappungsprüfung
	 * im Service.
	 */
	List<Booking> findByRaumIdAndDatum(String raumId, String datum);

}
