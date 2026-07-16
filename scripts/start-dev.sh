#!/usr/bin/env bash
#
# start-dev.sh
#
# Startet die lokale Entwicklungsumgebung für Calvin: den Booking Service
# (Spring Boot, Port 8080) und das Frontend (Vite Dev-Server, Port 5173).
#
# - Das Backend startet zuerst; sein Log liegt unter logs/backend.log.
# - Auf einen erfolgreichen Health-Check (GET /api/hello) wird gewartet.
# - Danach startet das Frontend; dessen Ausgabe erscheint auf der Konsole.
# - Beide laufen in eigenen Prozessgruppen und werden beim Beenden (Ctrl+C
#   bzw. Signal) gemeinsam und sauber gestoppt.
#
# Voraussetzung: scripts/install-sdk.sh wurde einmal ausgeführt (Java + Maven).

# Kein 'set -u': SDKMAN's Skripte sind damit inkompatibel.
set -eo pipefail

# --- Pfade ----------------------------------------------------------------

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
LOG_DIR="${ROOT_DIR}/logs"
BACKEND_LOG="${LOG_DIR}/backend.log"

BACKEND_URL="http://localhost:8080/api/hello"
FRONTEND_PORT=5173

# --- Hilfsfunktionen ------------------------------------------------------

log()  { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[!]\033[0m %s\n' "$*" >&2; }
err()  { printf '\033[1;31m[x]\033[0m %s\n' "$*" >&2; }

port_belegt() { curl -sS -o /dev/null "http://localhost:$1" 2>/dev/null; }

# Prozessgruppen-IDs der beiden Dienste (via setsid == PID des Gruppenführers).
BACKEND_PGID=""
FRONTEND_PGID=""
CLEANED=""

cleanup() {
  [ -n "${CLEANED}" ] && return
  CLEANED=1
  log "Fahre Entwicklungsumgebung herunter ..."
  # Ganze Prozessgruppen beenden (mvnw + Java-Kind bzw. npm + vite-Kind).
  for pgid in "${FRONTEND_PGID}" "${BACKEND_PGID}"; do
    if [ -n "${pgid}" ] && kill -0 "-${pgid}" 2>/dev/null; then
      kill -TERM "-${pgid}" 2>/dev/null || true
    fi
  done
}
# INT/TERM: aufräumen und beenden. EXIT: aufräumen (idempotent), falls ein
# Dienst von selbst endet. Die Dienste laufen in eigenen Prozessgruppen
# (setsid), daher wird per `wait` blockiert – ein Signal unterbricht `wait`
# und löst den Trap zuverlässig aus (anders als bei einem Vordergrund-Kind).
trap 'cleanup; exit 0' INT TERM
trap cleanup EXIT

# --- Voraussetzungen prüfen ----------------------------------------------

# shellcheck disable=SC1091
[ -s "${HOME}/.sdkman/bin/sdkman-init.sh" ] && source "${HOME}/.sdkman/bin/sdkman-init.sh"

if ! command -v java >/dev/null 2>&1; then
  err "Java nicht gefunden. Bitte zuerst scripts/install-sdk.sh ausführen."
  exit 1
fi

if port_belegt 8080; then
  err "Port 8080 ist bereits belegt – läuft der Booking Service schon? Abbruch."
  exit 1
fi
if port_belegt "${FRONTEND_PORT}"; then
  err "Port ${FRONTEND_PORT} ist bereits belegt – läuft Vite schon? Abbruch."
  exit 1
fi

mkdir -p "${LOG_DIR}"

# --- Backend starten ------------------------------------------------------

log "Starte Booking Service (Spring Boot) auf :8080 ... (Log: ${BACKEND_LOG})"
# setsid: eigene Prozessgruppe, damit sich später der ganze Baum beenden lässt.
setsid bash -c "cd '${ROOT_DIR}/backend' && exec ./mvnw -q spring-boot:run" \
  > "${BACKEND_LOG}" 2>&1 &
BACKEND_PGID=$!

log "Warte auf das Backend (${BACKEND_URL}) ..."
for i in $(seq 1 90); do
  if curl -sS -f "${BACKEND_URL}" -o /dev/null 2>/dev/null; then
    log "Backend ist bereit (nach ${i}s)."
    break
  fi
  if ! kill -0 "-${BACKEND_PGID}" 2>/dev/null; then
    err "Backend-Prozess ist beendet. Letzte Log-Zeilen:"
    tail -n 30 "${BACKEND_LOG}" >&2 || true
    exit 1
  fi
  sleep 1
  if [ "${i}" -eq 90 ]; then
    err "Backend nicht innerhalb von 90s erreichbar. Letzte Log-Zeilen:"
    tail -n 30 "${BACKEND_LOG}" >&2 || true
    exit 1
  fi
done

# --- Frontend starten -----------------------------------------------------

log "Starte Frontend (Vite) auf :${FRONTEND_PORT} ..."
log "Zum Beenden Ctrl+C drücken – beide Prozesse werden gestoppt."
# Eigene Prozessgruppe; Ausgabe erbt die Konsole (Vite-Log sichtbar).
setsid bash -c "cd '${ROOT_DIR}/frontend' && exec npm run dev" &
FRONTEND_PGID=$!

# Warten, bis ein Dienst endet (oder ein Signal kommt). `wait -n` kehrt zurück,
# sobald das erste Kind endet; der EXIT-Trap stoppt dann den jeweils anderen.
wait -n || true
log "Ein Dienst wurde beendet – stoppe die Umgebung."
