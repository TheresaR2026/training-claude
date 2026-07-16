---
paths:
  - frontend/**/*
---
# Frontend-Architektur

Diese Regel beschreibt den **inneren Aufbau** des Frontends. Der Tech-Stack ist in
[tech-stack.md](tech-stack.md) festgelegt, die API-/DTO-Anbindung in
[api-dtos.md](api-dtos.md), der Prototyp-Scope in [prototyp-scope.md](prototyp-scope.md).

## Struktur: nach Feature

Der Code wird **nach Feature** organisiert. Jedes Feature besitzt seine eigenen
Komponenten, Hooks und API-Aufrufe. Feature-Namen folgen der
[Ubiquitous Language](../docs/ubiquitous-language.md) aus dem Glossar
(z. B. `raeume`, `buchungen`).

```text
frontend/src/
  features/
    raeume/            # Konferenzräume finden + Verfügbarkeit
      components/      # Feature-Komponenten (z. B. RaumListe, RaumKarte)
      hooks/           # z. B. useRaeume() – kapselt Laden/Fehler
      api.ts           # feature-spezifische Aufrufe (nutzt src/api/)
      schema.ts        # zod-Schemas des Features
    buchungen/         # Raumbuchungen anlegen / ansehen / stornieren
      components/
      hooks/
      api.ts
      schema.ts
  components/
    ui/                # ShadCN-Komponenten (querschnittlich)
    <shared>           # querschnittliche Komponenten (Layout, Hintergrund …)
  api/                 # querschnittliche Infrastruktur: client.ts, types.gen.ts
  lib/                 # utils, format, mock-data (querschnittlich)
  pages/               # dünne Routen-Seiten, die Features zusammensetzen
  App.tsx  main.tsx
```

- **Feature-spezifisch** → in `features/<feature>/`.
- **Querschnittlich** (von mehreren Features genutzt) → `components/`, `api/`,
  `lib/`. Faustregel: erst querschnittlich machen, wenn ein zweites Feature es
  wirklich braucht – nicht auf Vorrat.
- `pages/` bleibt **dünn**: eine Seite setzt Feature-Komponenten zusammen und
  enthält selbst wenig Logik.
- **Migration:** Der bestehende By-Type-Code (`components/`, `pages/`) wird
  schrittweise in diese Struktur überführt; neuer Code entsteht direkt
  feature-basiert.

## Server-Daten: useState + useEffect in Custom Hooks

Daten vom Booking Service werden mit **`useState` + `useEffect`** geladen – ohne
zusätzliche Daten-Bibliothek. Diese Logik lebt **nicht** direkt in der Komponente,
sondern in einem **Custom Hook** pro Datenzugriff im jeweiligen Feature.

```ts
// features/raeume/hooks/use-raeume.ts
export function useRaeume(standortId: string) {
  const [data, setData] = useState<RoomDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let aktiv = true;
    setLoading(true);
    getRooms(standortId)
      .then((r) => aktiv && setData(r))
      .catch((e) => aktiv && setError(e))
      .finally(() => aktiv && setLoading(false));
    return () => { aktiv = false; };
  }, [standortId]);

  return { data, loading, error };
}
```

- Der Hook liefert immer `{ data, loading, error }` – Komponenten rendern daraus
  Lade- und Fehlerzustände.
- Der Hook ruft die **Feature-API** (`features/<f>/api.ts`) auf, nie `fetch`
  direkt (siehe [api-dtos.md](api-dtos.md)).
- Beim Cleanup wird auf abgebrochene Effekte geachtet (`aktiv`-Flag), damit kein
  State nach dem Unmount gesetzt wird.
- Reiner UI-Zustand (offene Dialoge, Auswahl) bleibt lokales `useState`. Nur
  wirklich app-weiter Zustand kommt in einen React-Context.

## Formulare: react-hook-form + zod

Formulare (z. B. der Buchungsdialog) nutzen **react-hook-form** für den
Formularzustand und **zod** für die Validierung.

```ts
// features/buchungen/schema.ts
export const buchungSchema = z.object({
  roomId: z.string().min(1, "Raum wählen"),
  start:  z.string().datetime(),
  zweck:  z.string().min(1, "Zweck angeben"),
});

// im Dialog
const form = useForm({ resolver: zodResolver(buchungSchema) });
```

- Validierungsregeln stehen **einmal** im zod-Schema des Features (`schema.ts`).
- Formulare werden über die **ShadCN-Form-Komponenten** an react-hook-form
  angebunden (`npx shadcn@latest add form`).
- Fehlermeldungen sind auf Deutsch und folgen der Ubiquitous Language.
- Diese Client-Validierung ersetzt **nicht** die serverseitige Prüfung – der
  Booking Service bleibt die verbindliche Instanz (siehe
  [Backend-Micro-Architektur](../backend/micro-architecture.md)).

## Styling: Utility-Klassen + Design-Tokens

Gestylt wird **direkt im JSX** mit Tailwind-Utility-Klassen. Geteilte
Design-Werte (Farben, Abstände, Schriften) stehen **einmal** als Tokens im
`@theme`-Block von `index.css`.

```css
/* index.css */
@theme { --color-brand: …; --radius-card: …; }
```
```tsx
<div className="flex gap-4 text-brand">…</div>
```

- **Keine** `.css`/`.module.css`-Dateien pro Komponente.
- Klassen werden mit `cn()` aus `@/lib/utils` zusammengeführt (bedingte Klassen,
  Merging).
- Wiederkehrende Werte gehören als Token in `@theme`, nicht als „magische"
  Zahl mehrfach in die Klassen.
- Globales/Basis-CSS ausschließlich in `index.css`.

## Komponenten-Verantwortung: Container vs. Präsentation

Datenbeschaffung und Darstellung werden **getrennt**:

```text
RaeumePage (Container)  --  useRaeume()  -->  Daten
        |  rooms={…}
        v
RaumListe / RaumKarte (Präsentation)  --  nur Props, kein Laden
```

- **Container** (die Seite in `pages/` oder ein kleiner Wrapper) ruft den
  Feature-Hook auf und reicht **einfache Props** nach unten.
- **Präsentationskomponenten** rendern nur, was sie per Props bekommen – **kein**
  Daten-Laden, keine Hooks auf Server-Daten. Dadurch sind sie leicht wiederver-
  wendbar und testbar.
- Präsentationskomponenten liegen in `features/<f>/components/` (bzw. in
  `components/`, wenn querschnittlich).

## Markup: semantisches HTML + Barrierefreiheit

- **Semantische Elemente** statt anklickbarer `<div>`: `<button>`, `<nav>`,
  `<main>`, `<ul>/<li>`, `<form>` …
- Für interaktive Bausteine (Dialog, Select, Tooltip …) die **ShadCN-Primitive**
  nutzen – nicht selbst mit `div` nachbauen.
- **Barrierefreiheits-Basis** einhalten: `<label>` an jedem Eingabefeld,
  `alt`-Texte, per Tastatur bedienbar, sinnvoller Fokus.
- Texte auf Deutsch und gemäß [Ubiquitous Language](../docs/ubiquitous-language.md).
