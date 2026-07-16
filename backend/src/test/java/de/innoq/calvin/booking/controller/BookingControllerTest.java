package de.innoq.calvin.booking.controller;

import de.innoq.calvin.booking.dto.BuchungAnlegenRequest;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-End-Integrationstest des Buchungs-Endpunkts gegen die echte H2-Datenbank mit
 * vollständigem Application-Context.
 */
@SpringBootTest
@Transactional
@ActiveProfiles("test")
class BookingControllerTest {

	@Autowired
	private WebApplicationContext context;

	@Autowired
	private ObjectMapper objectMapper;

	private MockMvc mockMvc;

	@BeforeEach
	void setUp() {
		this.mockMvc = MockMvcBuilders.webAppContextSetup(this.context).build();
	}

	@Test
	void legtEineBuchungAn() throws Exception {
		BuchungAnlegenRequest req = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00",
				"Team-Sync", "Kurzes Sync");

		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(req)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.id").exists())
			.andExpect(jsonPath("$.raumId").value("koeln-veedel"))
			.andExpect(jsonPath("$.meetingtitel").value("Team-Sync"));
	}

	@Test
	void weistDoppelbuchungImSelbenZeitraumAb() throws Exception {
		BuchungAnlegenRequest erste = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst",
				null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(erste)))
			.andExpect(status().isCreated());

		// Überlappt mit 09:00–10:00 -> muss abgewiesen werden (QS-2).
		BuchungAnlegenRequest zweite = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:30", "10:30",
				"Zweit", null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(zweite)))
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.message").exists());
	}

	@Test
	void erlaubtDirektAngrenzendeBuchung() throws Exception {
		BuchungAnlegenRequest erste = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst",
				null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(erste)))
			.andExpect(status().isCreated());

		// 10:00–11:00 grenzt an, überlappt aber nicht -> erlaubt.
		BuchungAnlegenRequest angrenzend = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "10:00", "11:00",
				"Danach", null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(angrenzend)))
			.andExpect(status().isCreated());
	}

	@Test
	void weistUngueltigeEingabeAb() throws Exception {
		// Leerer Raum und leerer Meetingtitel -> Bean-Validation greift.
		BuchungAnlegenRequest ungueltig = new BuchungAnlegenRequest("", "2026-07-20", "09:00", "10:00", "", null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(ungueltig)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.message").exists());
	}

	@Test
	void listetAlleBuchungenAuf() throws Exception {
		BuchungAnlegenRequest erste = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "09:00", "10:00", "Erst",
				"Notiz A");
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(erste)))
			.andExpect(status().isCreated());
		BuchungAnlegenRequest zweite = new BuchungAnlegenRequest("koeln-dom", "2026-07-21", "13:00", "14:00", "Zweit",
				null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(zweite)))
			.andExpect(status().isCreated());

		this.mockMvc.perform(get("/api/bookings"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(2)))
			.andExpect(jsonPath("$[0].id").exists())
			.andExpect(jsonPath("$[0].raumId").value("koeln-veedel"))
			.andExpect(jsonPath("$[0].meetingtitel").value("Erst"))
			.andExpect(jsonPath("$[0].notiz").value("Notiz A"))
			.andExpect(jsonPath("$[1].raumId").value("koeln-dom"));
	}

	@Test
	void listetLeereListeWennKeineBuchungen() throws Exception {
		this.mockMvc.perform(get("/api/bookings")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
	}

	@Test
	void weistEndeVorStartAb() throws Exception {
		BuchungAnlegenRequest verdreht = new BuchungAnlegenRequest("koeln-veedel", "2026-07-20", "11:00", "10:00",
				"Verdreht", null);
		this.mockMvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(json(verdreht)))
			.andExpect(status().isBadRequest());
	}

	private String json(Object value) throws Exception {
		return this.objectMapper.writeValueAsString(value);
	}

}
