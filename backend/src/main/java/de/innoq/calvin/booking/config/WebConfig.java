package de.innoq.calvin.booking.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web-Konfiguration des Booking Service.
 *
 * <p>Erlaubt CORS für die REST-API, damit ein separat gehostetes Frontend
 * (z. B. die GitHub-Codespaces-URL) das Backend direkt aus dem Browser
 * aufrufen kann. Statt einer festen URL werden Origin-Muster verwendet, damit
 * die Konfiguration unabhängig vom konkreten Codespace-Namen funktioniert.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOriginPatterns(
                        "https://*.app.github.dev", // GitHub Codespaces (Frontend)
                        "http://localhost:*")       // lokale Entwicklung
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
