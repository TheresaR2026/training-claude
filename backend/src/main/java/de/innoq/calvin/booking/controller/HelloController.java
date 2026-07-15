package de.innoq.calvin.booking.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Einfacher Verbindungstest-Endpunkt. Dient dazu, die Verbindung zwischen
 * Frontend und Booking Service zu prüfen.
 */
@RestController
@RequestMapping("/api")
public class HelloController {

    // Explizit text/plain: sonst würde die Content-Negotiation bei einem
    // "Accept: application/json" des Clients die reine Zeichenkette als
    // application/json ausliefern – "Hello World!" ist aber kein gültiges JSON.
    @GetMapping(value = "/hello", produces = MediaType.TEXT_PLAIN_VALUE)
    public String hello() {
        return "Hello World!";
    }
}
