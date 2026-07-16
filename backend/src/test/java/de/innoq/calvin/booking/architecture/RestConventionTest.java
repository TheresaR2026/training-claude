package de.innoq.calvin.booking.architecture;

import java.util.Set;
import java.util.TreeSet;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Sichert die REST-Konvention aus {@code micro-architecture.md} ab: Ressourcen sind
 * Substantive, die Aktion steckt im HTTP-Verb – kein Verb/keine Aktion im Pfad. Prüft die
 * tatsächlich von Spring registrierten Pfade unter {@code /api}.
 */
@SpringBootTest
@ActiveProfiles("test")
class RestConventionTest {

	/**
	 * Verb-/Aktions-Segmente, die nicht im Pfad stehen dürfen. Reine Ressourcen-
	 * Substantive (bookings, rooms, availability …) sind erlaubt.
	 */
	private static final Set<String> VERBOTENE_SEGMENTE = Set.of("hello", "get", "post", "put", "delete", "create",
			"update", "remove", "add", "list", "find", "fetch", "save", "login", "logout");

	@Autowired
	private RequestMappingHandlerMapping handlerMapping;

	@Test
	void apiPfadeSindRessourcenSubstantiveOhneVerben() {
		Set<String> verletzungen = new TreeSet<>();

		for (RequestMappingInfo info : this.handlerMapping.getHandlerMethods().keySet()) {
			if (info.getPathPatternsCondition() == null) {
				continue;
			}
			info.getPathPatternsCondition().getPatterns().forEach((pattern) -> {
				String pfad = pattern.getPatternString();
				if (!pfad.startsWith("/api")) {
					return;
				}
				for (String segment : pfad.split("/")) {
					if (segment.isBlank() || segment.startsWith("{")) {
						continue;
					}
					if (VERBOTENE_SEGMENTE.contains(segment.toLowerCase())) {
						verletzungen.add(pfad + " (Segment '" + segment + "')");
					}
				}
			});
		}

		assertThat(verletzungen).as("REST-Pfade unter /api dürfen keine Verben/Aktionen enthalten").isEmpty();
	}

}
