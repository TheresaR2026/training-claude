import { useEffect, useRef, useState } from "react"
import { NavLink, Outlet, useOutletContext } from "react-router-dom"
import { CalendarCheck, MapPin, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { TigerRegen } from "@/components/tiger-regen"
import { ZeitHintergrund, istNachtStunde } from "@/components/zeit-hintergrund"
import { StandortKarte } from "@/components/standort-karte"
import { BackendVerbindung } from "@/features/system/components/backend-verbindung"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { createBooking, type NeueBuchung } from "@/features/buchungen/api"
import { useBuchungen } from "@/features/buchungen/hooks/use-buchungen"
import { mischeBuchungen } from "@/features/buchungen/buchungen"
import { type Buchung } from "@/lib/mock-data"

/** Kontext, den die App-Shell an alle Seiten weitergibt. */
export interface LayoutContext {
  standortId: string
  setStandortId: (id: string) => void
  /** Alle Buchungen des Mitarbeiters (inkl. in dieser Sitzung angelegter). */
  buchungen: Buchung[]
  /** Ob die Buchungen noch vom Booking Service geladen werden. */
  buchungenLoading: boolean
  /** Fehler beim Laden der Buchungen, sonst null. */
  buchungenError: Error | null
  /** Legt eine Buchung am Booking Service an und gibt die gespeicherte zurück. */
  bucheRaum: (neu: NeueBuchung) => Promise<Buchung>
  /** Aktuell gewählte Startzeit – steuert u.a. den Tageszeit-Hintergrund. */
  zeit: string
  setZeit: (zeit: string) => void
}

/** Zugriff auf den aktiven Standort aus einer Seite heraus. */
export function useLayout() {
  return useOutletContext<LayoutContext>()
}

const navLinks = [
  { to: "/", label: "Räume finden", icon: MapPin, end: true },
  { to: "/meine-buchungen", label: "Meine Buchungen", icon: CalendarCheck, end: false },
]

export function AppLayout() {
  const [standortId, setStandortId] = useState("koeln")
  const [mobileOpen, setMobileOpen] = useState(false)
  // Buchungen sind app-weiter Zustand (Übersicht, Detailansicht, Verfügbarkeit,
  // Buchungsdialog) und werden einmal zentral vom Booking Service geladen.
  const {
    data: geladeneBuchungen,
    loading: buchungenLoading,
    error: buchungenError,
  } = useBuchungen()
  const [buchungen, setBuchungen] = useState<Buchung[]>([])
  const [zeit, setZeit] = useState("09:00")

  // Vom Backend geladene Buchungen übernehmen und mit lokal angelegten
  // zusammenführen. Das Mischen (statt Überschreiben) schützt vor einem Race:
  // Löst die initiale Ladung erst nach einem `bucheRaum`-Aufruf auf, würde ein
  // reines Überschreiben die gerade angelegte Buchung verwerfen.
  useEffect(() => {
    setBuchungen((vorher) => mischeBuchungen(geladeneBuchungen, vorher))
  }, [geladeneBuchungen])

  const bucheRaum = async (neu: NeueBuchung): Promise<Buchung> => {
    const gespeichert = await createBooking(neu)
    setBuchungen((vorher) => [...vorher, gespeichert])
    return gespeichert
  }

  // Easter Egg: 7× schnell auf das Logo klicken lässt Tiger regnen.
  const [eggAktiv, setEggAktiv] = useState(false)
  const klicks = useRef(0)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  function logoKlick() {
    klicks.current += 1
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => (klicks.current = 0), 1200)
    if (klicks.current >= 7) {
      klicks.current = 0
      setEggAktiv(true)
      setTimeout(() => setEggAktiv(false), 5000)
    }
  }

  const standortWahl = (
    <StandortKarte standortId={standortId} onSelect={setStandortId} />
  )

  // Nachts schaltet die App in den Dark-Mode, damit Inhalte auf dem
  // dunkelblauen Nachthimmel lesbar bleiben. Die Klasse landet auf <html>,
  // damit auch per Portal gerenderte Elemente (Dialoge, Sheets, Dropdowns,
  // Tooltips) und der Seitenhintergrund mitschalten.
  const nacht = istNachtStunde(zeit)

  useEffect(() => {
    const wurzel = document.documentElement
    wurzel.classList.toggle("dark", nacht)
    return () => wurzel.classList.remove("dark")
  }, [nacht])

  return (
    <div className="relative flex min-h-svh flex-col bg-background">
      {/* Hintergrund richtet sich nach der gewählten Uhrzeit */}
      <ZeitHintergrund zeit={zeit} />

      {eggAktiv && <TigerRegen />}

      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
          {/* Logo mit Markenzeichen (klickbar für das Easter Egg) */}
          <NavLink
            to="/"
            onClick={logoKlick}
            className="flex items-center gap-2 select-none"
          >
            <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 hover:-rotate-6">
              C
            </span>
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-lg font-semibold tracking-tight text-transparent">
              Calvin
            </span>
          </NavLink>

          {/* Desktop-Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex-1" />

          {/* Standort-Wahl (Karte) – rechts in der Kopfzeile */}
          <div className="hidden md:block">{standortWahl}</div>

          {/* Mobile: Burger-Menü */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  aria-label="Menü öffnen"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Calvin</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4">
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Standort
                  </p>
                  {standortWahl}
                </div>
                <nav className="flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-accent text-accent-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )
                      }
                    >
                      <link.icon className="size-4" />
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet
          context={
            {
              standortId,
              setStandortId,
              buchungen,
              buchungenLoading,
              buchungenError,
              bucheRaum,
              zeit,
              setZeit,
            } satisfies LayoutContext
          }
        />
      </main>

      {/* Verbindungsstatus zum Booking Service (Front-/Backend-Test) */}
      <footer className="relative z-10 border-t bg-background/80 py-3 backdrop-blur">
        <div className="mx-auto w-full max-w-6xl px-4">
          <BackendVerbindung />
        </div>
      </footer>
    </div>
  )
}
