package de.innoq.calvin.booking.architecture;

import java.io.InputStream;
import java.util.Properties;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Sichert die Architekturentscheidung aus ADR-002 ab: H2 wird als *dateibasierte*
 * Datenbank betrieben (File-Modus), nicht In-Memory. Geprüft wird die ausgelieferte
 * Hauptkonfiguration ({@code application.properties}) – das Test-Profil darf davon
 * abweichen (In-Memory für schnelle, isolierte Tests).
 */
class DatabaseConfigTest {

	@Test
	void hauptkonfigurationNutztDateibasiertesH2() throws Exception {
		Properties props = new Properties();
		try (InputStream in = getClass().getResourceAsStream("/application.properties")) {
			assertThat(in).as("application.properties muss auf dem Classpath liegen").isNotNull();
			props.load(in);
		}

		String url = props.getProperty("spring.datasource.url");
		assertThat(url).as("ADR-002: H2 im File-Modus (jdbc:h2:file:...), nicht In-Memory")
			.isNotNull()
			.startsWith("jdbc:h2:file:")
			.doesNotContain(":mem:");
	}

}
