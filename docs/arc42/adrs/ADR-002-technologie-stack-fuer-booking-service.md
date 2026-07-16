# ADR-002: Technologie-Stack für den Booking Service

**Status**: Akzeptiert

**Datum**: 2026-07-15

## Kontext

Laut [ADR-001](ADR-001-frontend-prototyp-und-booking-service.md) wird der Frontend-Prototyp
(React, TypeScript, Vite, Tailwind, ShadCN) behalten und um einen **Booking Service** als
Backend ergänzt. Die Kommunikation erfolgt über eine REST API (JSON über HTTPS).

Für den Booking Service ist die Technologie noch offen. Der Service wird in einer späteren
Aufgabe selbst implementiert. Daraus ergeben sich folgende Anforderungen:

- **REST-API** (JSON) als Schnittstelle zur SPA
- **Kompatibilität mit einer dateibasierten Datenbank** (z. B. SQLite, H2) für einen
  einfachen, serverlosen Betrieb in der Prototyping-Phase
- **Schnelle Entwicklung** möglich
- Nutzung einer Technologie, in der **vorhandene Erfahrung** besteht (der Service wird
  selbst implementiert)

Relevante Qualitätsziele aus der [Architekturdokumentation](../arc42.md):

- **QS-2 (Zuverlässigkeit / Doppelbuchungen):** serverseitige Transaktionsmechanismen nötig
- **QS-1 (Performance):** Suchergebnisse < 500 ms bei 150 Nutzern

## Betrachtete Optionen

Es wurden drei Technologien gegeneinander abgewogen.

### Option 1: Node.js + Express + TypeScript (SQLite via better-sqlite3)

Vorteile:

- Gleiche Sprache wie das Frontend (TypeScript) → ein Sprach-Ökosystem im gesamten Projekt
- Minimaler Setup-Overhead, sehr schneller Start
- SQLite ohne separaten DB-Server nutzbar

Nachteile:

- Transaktions- und Konfliktlogik (QS-2) muss weitgehend selbst gebaut werden
- Wenig strukturelle Vorgaben out-of-the-box → mehr Eigendisziplin nötig

### Option 2: Python + FastAPI (SQLite via SQLModel/SQLAlchemy)

Vorteile:

- Sehr schnelle Entwicklung
- Automatisch generierte OpenAPI-/Swagger-Dokumentation
- Starke Request-Validierung über Pydantic

Nachteile:

- Zweite Sprache im Projekt neben dem TypeScript-Frontend
- Async- und Transaktionshandling müssen sorgfältig umgesetzt werden

### Option 3: Java + Spring Boot (H2 als dateibasierte DB) — gewählt

Vorteile:

- INNOQ-Hausstack → vorhandene Erfahrung, gute Wartbarkeit
- Robuste, ausgereifte Transaktionsmechanismen (Spring Data JPA / `@Transactional`) →
  gute Grundlage für QS-2 (Verhinderung von Doppelbuchungen)
- H2 lässt sich als dateibasierte DB betreiben und später ohne Bruch gegen eine
  produktive DB tauschen (JPA-Abstraktion)
- REST-API über Spring Web (`@RestController`), OpenAPI-Doku via `springdoc`

Nachteile:

- Mehr Boilerplate und höherer initialer Setup-Aufwand
- Langsamerer Prototyping-Zyklus als bei Node.js oder FastAPI

## Entscheidung

Der Booking Service wird mit **Java 21 + Spring Boot 4** umgesetzt (bei der Umsetzung
lieferte Spring Initializr Spring Boot 4.1.0 als aktuelle GA-Version; Spring Framework 7).
Als dateibasierte Datenbank kommt **H2** (File-Modus) zum Einsatz, angebunden über
**Spring Data JPA**. Die REST-API wird mit Spring Web bereitgestellt; die API-Spezifikation
wird als OpenAPI-Dokument (via `springdoc`) gepflegt.

Der Quellcode liegt unter `backend/`.

## Begründung

- **Erfahrung / Umsetzbarkeit:** Java + Spring Boot ist der Stack, in dem die größte
  Sicherheit besteht — entscheidend, da der Service selbst implementiert wird.
- **QS-2 (Doppelbuchungen):** Spring Data JPA bietet ausgereifte, deklarative Transaktionen
  und Sperrmechanismen (z. B. optimistisches/pessimistisches Locking) — eine solide Basis
  für die 99,9-%-Prävention von Doppelbuchungen.
- **Dateibasierte DB:** H2 erfüllt die Anforderung einer dateibasierten Datenbank und
  eignet sich für die Prototyping-Phase; durch die JPA-Abstraktion ist ein späterer Wechsel
  auf eine produktive DB mit geringem Aufwand möglich.
- Der höhere Setup-Aufwand wird bewusst in Kauf genommen, da die Zuverlässigkeitsanforderung
  (QS-2) und die vorhandene Erfahrung schwerer wiegen als der schnellere Prototyping-Zyklus
  der Alternativen.

## Zukunftsfähigkeit und Ökosystem

- **Langlebigkeit:** Java (LTS-Releases alle 2 Jahre, aktuell 21) und Spring Boot sind der
  De-facto-Standard für Java-Backends und werden aktiv weiterentwickelt. Kein Risiko einer
  auslaufenden Plattform; Trends wie GraalVM Native Images werden von Spring Boot bereits
  unterstützt.
- **Verfügbarkeit von Entwicklern:** Java gehört durchgängig zu den meistgenutzten Sprachen,
  Spring Boot ist das verbreitetste Java-Framework und zudem INNOQ-Hausstack. Passende
  Entwickler sind sowohl intern als auch am Markt gut zu finden.
- **Dokumentation:** Offizielle Spring-Dokumentation, Spring Guides und eine große Community
  (Stack Overflow, Baeldung) bieten sehr umfangreiche Ressourcen. Zu beachten ist, dass viel
  veraltetes Material zu Spring Boot 2 (`javax.*`) kursiert — es ist auf Spring Boot 3/4
  (`jakarta.*`, Spring Framework 6/7) zu achten. Spring Boot 4 hat zudem einige Starter
  umbenannt (z. B. `spring-boot-starter-web` → `spring-boot-starter-webmvc`).
- **Austauschbarkeit von H2:** H2 ist bewusst nur für die Prototyping-Phase gewählt und nicht
  für produktiven Betrieb unter Last gedacht. Durch die JPA-Abstraktion ist der spätere
  Wechsel auf eine produktive Datenbank (z. B. PostgreSQL) mit geringem Aufwand möglich — die
  Zukunftsfähigkeit hängt damit nicht an H2 selbst.

## Konsequenzen

- Es entsteht ein zweites Sprach-Ökosystem (Java) neben dem TypeScript-Frontend.
- Der initiale Projekt-Setup ist aufwändiger; dafür profitiert der Service von den
  Konventionen und der Robustheit des Spring-Ökosystems.
- Die dateibasierte H2-DB ist für die Prototyping-Phase gedacht; für den produktiven Betrieb
  ist ein späterer DB-Wechsel einzuplanen (separater ADR bei Bedarf).
