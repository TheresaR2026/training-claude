---
paths:
  - backend/**/*
---
# Booking Service – Micro-Architektur

Diese Regel beschreibt den **inneren Aufbau** des Booking Service (Java 21 +
Spring Boot 4, H2, Spring Data JPA). Der Technologie-Stack ist in
[ADR-002](../../../docs/arc42/adrs/ADR-002-technologie-stack-fuer-booking-service.md)
festgelegt.

## Code-Layout: nach Schichten (Layer)

Der Code wird **nach technischer Rolle** gruppiert (Layered Architecture), nicht
nach Feature. Das ist die verbreitetste und am leichtesten verständliche Struktur
für Spring Boot.

```text
backend/src/main/java/<base-package>/
  controller/    # REST-Endpunkte (@RestController)
  service/       # Geschäftslogik (@Service)
  repository/    # Datenzugriff (Spring Data JPA, @Repository)
  model/         # JPA-Entities (@Entity)
  dto/           # Request-/Response-Objekte (siehe unten)
```

- Die Abhängigkeit zeigt **immer nach innen**: `controller` → `service` →
  `repository`. Ein Controller ruft nie direkt ein Repository auf.
- Der `model`-Layer (Entities) kennt keine der anderen Schichten.

## DTOs: getrennt von den Entities

Die JSON-Daten zum/vom Frontend nutzen **eigene DTO-Klassen**, getrennt von den
JPA-Entities.

```text
Frontend  <-- BookingDto -->  Controller
                                  |
                              Booking (Entity)  <-->  H2 DB
```

- **Entities** (`model/`) bilden die Datenbank ab und bleiben serverintern.
- **DTOs** (`dto/`) bilden die API ab. So bleibt die API stabil, wenn sich die
  Datenbank ändert, und interne Felder werden nicht nach außen geleakt.
- Die Umwandlung Entity ↔ DTO passiert im **Service-Layer** (oder in einem
  kleinen Mapper), nicht im Controller.

## Fehlerbehandlung: zentral

Fehler werden **an einer zentralen Stelle** in JSON-Antworten übersetzt, nicht in
jedem Controller einzeln.

- Eine Klasse mit `@RestControllerAdvice` fängt die Exceptions und mappt sie auf
  den passenden HTTP-Status und einen einheitlichen Error-Body.
- Fachliche Fehler werden als eigene Exceptions geworfen (z. B.
  `RoomAlreadyBookedException` → `409 Conflict`).
- Controller bleiben schlank und werfen nur die Exception – sie bauen keine
  Fehlerantworten selbst.

```text
Controller wirft RoomAlreadyBookedException
        |
  @RestControllerAdvice (eine zentrale Klasse)
        |
  409 Conflict  { "error": "...", "message": "..." }
```

## Validierung: zweistufig

- **Einfache Feldvalidierung** (Pflichtfelder, Formate, Zeit in der Zukunft) über
  **Bean-Validation-Annotationen am DTO** (`@NotNull`, `@NotBlank`, `@Future`
  …). Der Controller erzwingt sie mit `@Valid @RequestBody`.
- **Fachliche Regeln, die die Datenbank/Entities einbeziehen** (z. B. „Slot noch
  frei?", „Raum existiert?") gehören in den **Service-Layer**.

```java
record BookingDto(
    @NotNull @Future LocalDateTime start,
    @NotBlank String roomId) {}
// Controller: create(@Valid @RequestBody BookingDto dto)
```

## Doppelbuchungen verhindern (QS-2): DB-Constraint + Transaktion

Doppelbuchungen werden primär über eine **Unique-Bedingung in der Datenbank**
verhindert – die einfachste zuverlässige Absicherung.

- Ein `UNIQUE`-Constraint auf `(room_id, timeslot)` macht eine Doppelbuchung
  physisch unmöglich.
- Der Buchungsvorgang läuft in einer Transaktion (`@Transactional`). Schlägt die
  zweite Buchung am Constraint fehl, wird das sauber in `409 Conflict` übersetzt.

```text
UNIQUE (room_id, timeslot)
Buchung A committet    -> OK
Buchung B gleicher Slot -> DB weist ab -> 409 Conflict
```

## Basis-Package

Der gesamte Code liegt unter dem Basis-Package **`de.innoq.calvin.booking`**
(Reverse-Domain: Unternehmen `innoq` + Produkt `calvin` + Service `booking`). Die
Schicht-Ordner hängen darunter:

```text
de.innoq.calvin.booking.controller
de.innoq.calvin.booking.service
de.innoq.calvin.booking.repository
de.innoq.calvin.booking.model
de.innoq.calvin.booking.dto
```

## REST-Endpunkte: Ressourcen als Substantive

Die Endpunkte folgen der klassischen REST-Konvention: **Ressourcen als
Substantive im Plural** unter `/api`, die **Aktion drückt das HTTP-Verb aus**
(`GET`, `POST`, `DELETE` …). Kein Verb im Pfad.

```text
GET    /api/rooms                    # Räume auflisten
GET    /api/rooms/{id}/availability  # Verfügbarkeit eines Raums prüfen
POST   /api/bookings                 # Buchung anlegen
DELETE /api/bookings/{id}            # Buchung stornieren
```

- Ressourcennamen im **Plural** (`rooms`, `bookings`).
- Unterressourcen werden verschachtelt (`/api/rooms/{id}/availability`).
- Der HTTP-Statuscode transportiert das Ergebnis (`201 Created`, `409 Conflict`,
  `404 Not Found` …).

## Tests: vollständige Integrationstests

Jeder Endpunkt wird **end-to-end** getestet.

- `@SpringBootTest` mit vollständigem Application-Context gegen die H2-Datenbank.
- Jeder Endpunkt bekommt mindestens einen Test über den echten HTTP-Weg.
- Ein Test stellt sicher, dass eine **Doppelbuchung abgewiesen** wird (→ `409`),
  als Absicherung von QS-2.

```text
@SpringBootTest für jeden Endpunkt
echte H2, voller App-Context
```

