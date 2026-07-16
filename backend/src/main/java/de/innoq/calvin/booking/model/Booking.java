package de.innoq.calvin.booking.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * Eine verbindliche Raumbuchung (CLVN-019). Bildet einen belegten Zeitraum eines
 * Konferenzraums ab.
 *
 * <p>
 * Der eindeutige Constraint auf {@code (raum_id, datum, von, bis)} macht eine exakte
 * Doppelbuchung auf Datenbankebene unmöglich (QS-2) und ergänzt die fachliche
 * Überlappungsprüfung im {@code BookingService}.
 */
@Entity
@Table(name = "buchungen", uniqueConstraints = @UniqueConstraint(name = "uk_buchung_slot",
		columnNames = { "raum_id", "datum", "von", "bis" }))
public class Booking {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "raum_id", nullable = false)
	private String raumId;

	@Column(nullable = false)
	private String datum;

	@Column(nullable = false)
	private String von;

	@Column(nullable = false)
	private String bis;

	@Column(nullable = false)
	private String meetingtitel;

	private String notiz;

	protected Booking() {
		// für JPA
	}

	public Booking(String raumId, String datum, String von, String bis, String meetingtitel, String notiz) {
		this.raumId = raumId;
		this.datum = datum;
		this.von = von;
		this.bis = bis;
		this.meetingtitel = meetingtitel;
		this.notiz = notiz;
	}

	public Long getId() {
		return this.id;
	}

	public String getRaumId() {
		return this.raumId;
	}

	public String getDatum() {
		return this.datum;
	}

	public String getVon() {
		return this.von;
	}

	public String getBis() {
		return this.bis;
	}

	public String getMeetingtitel() {
		return this.meetingtitel;
	}

	public String getNotiz() {
		return this.notiz;
	}

}
