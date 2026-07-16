#!/usr/bin/env bash
#
# install-sdk.sh
#
# Richtet die Entwicklungsumgebung für den Booking Service ein.
#
# Technologie-Stack laut ADR-002 (Java 21 + Spring Boot 3, H2, Spring Data JPA):
#   docs/arc42/adrs/ADR-002-technologie-stack-fuer-booking-service.md
#
# Das Skript installiert:
#   - SDKMAN (Versionsmanager für JVM-Tools)
#   - Java 21 (Eclipse Temurin, LTS)
#   - Maven (Build-Tool)
#   - VS-Code-Extensions für Java- und Spring-Boot-Entwicklung
#
# Das Skript ist idempotent: bereits vorhandene Komponenten werden übersprungen.

# Kein 'set -u' (nounset): SDKMAN's eigene Skripte sind damit inkompatibel und
# brechen mit "unbound variable" ab.
set -eo pipefail

# --- Konfiguration --------------------------------------------------------

# Bevorzugte Java-Version (Fallback, falls die Liste nicht abgefragt werden kann).
JAVA_FALLBACK_VERSION="21.0.11-tem"

# VS-Code-Extensions (Extension-Packs decken die einzelnen Tools mit ab).
VSCODE_EXTENSIONS=(
  "vscjava.vscode-java-pack"      # Extension Pack for Java (Sprache, Debugger, Test, Maven)
  "vmware.vscode-boot-dev-pack"   # Spring Boot Extension Pack (Tools, Initializr, Dashboard)
)

# --- Hilfsfunktionen ------------------------------------------------------

log()  { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[!]\033[0m %s\n' "$*" >&2; }

# --- SDKMAN ---------------------------------------------------------------

install_sdkman() {
  if [ -d "${HOME}/.sdkman" ]; then
    log "SDKMAN ist bereits installiert – überspringe."
  else
    log "Installiere SDKMAN ..."
    curl -s "https://get.sdkman.io" | bash
  fi

  # SDKMAN für dieses Skript verfügbar machen.
  # shellcheck disable=SC1091
  source "${HOME}/.sdkman/bin/sdkman-init.sh"

  # Installationen ohne Rückfragen (non-interaktiv) durchführen.
  export sdkman_auto_answer=true
  export sdkman_selfupdate_feature=false
}

# --- Java -----------------------------------------------------------------

install_java() {
  local version
  version="$(sdk list java 2>/dev/null \
    | grep -oE '21\.[0-9]+\.[0-9]+(\.[0-9]+)?-tem' \
    | head -n1 || true)"
  version="${version:-$JAVA_FALLBACK_VERSION}"

  if sdk list java 2>/dev/null | grep -q "installed.*${version}"; then
    log "Java ${version} ist bereits installiert – überspringe."
  else
    log "Installiere Java ${version} (Eclipse Temurin) ..."
    sdk install java "${version}"
  fi
  sdk default java "${version}"
}

# --- Maven ----------------------------------------------------------------

install_maven() {
  if command -v mvn >/dev/null 2>&1; then
    log "Maven ist bereits verfügbar ($(mvn -version 2>/dev/null | head -n1)) – überspringe."
  else
    log "Installiere Maven ..."
    sdk install maven
  fi
}

# --- VS-Code-Extensions ---------------------------------------------------

resolve_code_cli() {
  if command -v code >/dev/null 2>&1; then
    echo "code"
    return 0
  fi
  # Fallback: remote-cli des laufenden VS-Code-Servers.
  local cli
  cli="$(find /vscode -maxdepth 4 -type f -path '*/remote-cli/code' 2>/dev/null | head -n1 || true)"
  [ -n "${cli}" ] && echo "${cli}"
}

install_vscode_extensions() {
  local code_cli
  code_cli="$(resolve_code_cli)"

  if [ -z "${code_cli}" ]; then
    warn "VS-Code-CLI (code) nicht gefunden – Extensions werden übersprungen."
    warn "Manuell installieren: ${VSCODE_EXTENSIONS[*]}"
    return 0
  fi

  local ext
  for ext in "${VSCODE_EXTENSIONS[@]}"; do
    log "Installiere VS-Code-Extension: ${ext}"
    "${code_cli}" --install-extension "${ext}" --force
  done
}

# --- Ablauf ---------------------------------------------------------------

main() {
  log "Richte Entwicklungsumgebung für den Booking Service ein (ADR-002)."
  install_sdkman
  install_java
  install_maven
  install_vscode_extensions

  log "Fertig. Versionen:"
  java -version || warn "java nicht auf dem PATH – ggf. neue Shell öffnen."
  mvn -version | head -n1 || warn "mvn nicht auf dem PATH – ggf. neue Shell öffnen."

  cat <<'EOF'

Hinweis: SDKMAN wurde in die aktuelle Shell geladen. Für neue Terminals
initialisiert SDKMAN Java/Maven automatisch über die Shell-Startdatei.
EOF
}

main "$@"
