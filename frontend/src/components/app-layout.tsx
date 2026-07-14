import { useRef, useState } from "react"
import { NavLink, Outlet, useOutletContext } from "react-router-dom"
import { CalendarCheck, MapPin, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { TigerRegen } from "@/components/tiger-regen"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  getStandort,
  meineBuchungen,
  standorte,
  type Buchung,
} from "@/lib/mock-data"

/** Eingaben für eine neue Raumbuchung. */
export type NeueBuchung = Omit<Buchung, "id">

/** Kontext, den die App-Shell an alle Seiten weitergibt. */
export interface LayoutContext {
  standortId: string
  setStandortId: (id: string) => void
  /** Alle Buchungen des Mitarbeiters (inkl. in dieser Sitzung angelegter). */
  buchungen: Buchung[]
  /** Legt eine neue Buchung an und gibt sie zurück. */
  bucheRaum: (neu: NeueBuchung) => Buchung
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
  const [buchungen, setBuchungen] = useState<Buchung[]>(meineBuchungen)

  const bucheRaum = (neu: NeueBuchung): Buchung => {
    const buchung: Buchung = { ...neu, id: `b-${Date.now()}` }
    setBuchungen((vorher) => [...vorher, buchung])
    return buchung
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

  const standortSelect = (
    <Select
      value={standortId}
      onValueChange={(value) => value && setStandortId(value)}
    >
      <SelectTrigger className="w-[180px]">
        <MapPin className="size-4 opacity-70" />
        <SelectValue placeholder="Standort wählen">
          {(value: string) => getStandort(value)?.name ?? "Standort wählen"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {standorte.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  return (
    <div className="relative flex min-h-svh flex-col bg-background">
      {/* Dekorative, unscharfe Farbflächen im Hintergrund */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute top-32 -right-40 size-[28rem] rounded-full bg-secondary/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-80 rounded-full bg-primary/10 blur-3xl" />
      </div>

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

          {/* Standort-Selector (immer sichtbar) */}
          <div className="hidden md:block">{standortSelect}</div>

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
                  {standortSelect}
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
              bucheRaum,
            } satisfies LayoutContext
          }
        />
      </main>
    </div>
  )
}
