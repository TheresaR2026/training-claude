---
paths:
  - frontend/**/*
---
# Frontend: API-Anbindung & DTOs

Diese Regel beschreibt, wie das Frontend mit dem Booking Service und dessen DTOs
umgeht. Der Booking Service definiert seine DTOs und die REST-API in der
[Micro-Architektur-Regel](../backend/micro-architecture.md).

> **Aktueller Stand:** Der Prototyp arbeitet noch **ohne Backend** und mockt Daten
> (siehe [Prototyp-Scope](prototyp-scope.md)). Diese Regel legt fest, wie die
> Anbindung aussieht, sobald das Backend angestöpselt wird – und wie der Code
> schon jetzt strukturiert wird, damit der Wechsel Mock → echtes Backend an einer
> Stelle passiert.

## DTO-Typen: aus OpenAPI generiert

Die TypeScript-Typen für die DTOs werden **aus der OpenAPI-Spezifikation des
Booking Service generiert**, nicht von Hand geschrieben. So können die Typen
niemals gegenüber dem Backend driften.

```text
Booking Service OpenAPI-Spec (springdoc)
        |  npx openapi-typescript
        v
frontend/src/api/types.gen.ts   (BookingDto, RoomDto, …)
```

- Generierte Typen liegen in **`frontend/src/api/types.gen.ts`**.
- Die Datei ist **generiert** – nicht von Hand editieren; bei API-Änderungen neu
  generieren.
- Der Generierungs-Befehl wird als npm-Script hinterlegt (z. B.
  `npm run generate:api`).

## API-Layer: querschnittliche Infrastruktur + Feature-Aufrufe

Der HTTP-Zugriff ist zweigeteilt – passend zur
[feature-basierten Architektur](architecture.md):

```text
frontend/src/api/            # querschnittliche Infrastruktur
  client.ts                  # zentraler fetch-Wrapper (Basis-URL, Fehler, Header)
  types.gen.ts               # generierte DTO-Typen

frontend/src/features/<f>/
  api.ts                     # feature-spezifische Aufrufe, nutzen client.ts
                             #   z. B. getRooms(), createBooking()
```

- **`src/api/`** enthält nur Querschnittliches: den `client.ts` (Basis-URL,
  Header, einheitliches Fehler-Handling, das die zentralen Error-Responses des
  Backends auf JS-Fehler mappt) und die generierten Typen.
- **Feature-Aufrufe** (`getRooms()`, `createBooking()` …) liegen in
  `features/<feature>/api.ts` und rufen `client.ts` auf.
- Komponenten rufen **nie** `fetch` oder URLs direkt auf, sondern die
  Feature-API – meist über einen Custom Hook (siehe [architecture.md](architecture.md)).
- Der Umschalter **Mock ↔ echtes Backend** lebt nur in dieser API-Schicht. Die
  bestehenden Mock-Daten (`frontend/src/lib/mock-data.ts`) werden hinter denselben
  Funktionen bereitgestellt, sodass Komponenten unverändert bleiben.
