#!/usr/bin/env bash
# PreToolUse(Bash) guardrail: erzwingt Conventional Commits (.claude/rules/commits.md).
# Liest die Tool-Call-JSON von stdin und prüft nur `git commit` mit Inline-Message
# (-m/--message). Editor-/-F-/--amend-Commits ohne Inline-Message werden durchgelassen.

input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // ""')

# Nur git-commit-Aufrufe betrachten.
case "$cmd" in
*"git commit"*) ;;
*) exit 0 ;;
esac

# Inline-Message extrahieren (-m "…", -am '…', --message=…, --message …).
msg=$(printf '%s' "$cmd" \
	| grep -oE -- "(-[a-zA-Z]*m|--message=?)[[:space:]]*(\"[^\"]*\"|'[^']*')" \
	| head -1 \
	| sed -E "s/^-[a-zA-Z]*m[[:space:]]*//; s/^--message=?[[:space:]]*//; s/^[\"']//; s/[\"']$//" \
	|| true)

# Keine Inline-Message gefunden -> nicht vorab prüfbar, durchlassen.
[ -z "$msg" ] && exit 0

pattern='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: .+'
if printf '%s' "$msg" | grep -qE "$pattern"; then
	exit 0
fi

reason="Commit-Message verletzt Conventional Commits (.claude/rules/commits.md):
  \"$msg\"
Erwartet: type(scope): subject – z. B. \"feat(backend): Buchungen auflisten\".
Erlaubte Typen: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert."

jq -n --arg r "$reason" \
	'{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
exit 0
