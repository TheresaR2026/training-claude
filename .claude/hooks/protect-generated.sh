#!/usr/bin/env bash
# PreToolUse(Write|Edit) guardrail: schützt generierte / eingekaufte Dateien vor
# Handbearbeitung (tech-stack.md, api-dtos.md). Liest die Tool-Call-JSON von stdin.

input=$(cat)
f=$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.path // ""')
[ -z "$f" ] && exit 0

deny() {
	jq -n --arg r "$1" \
		'{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
	exit 0
}

case "$f" in
*/frontend/src/components/ui/*)
	deny "Diese Datei ist eine eingekaufte ShadCN-Primitive (tech-stack.md) und wird nicht von Hand editiert. Neu beziehen mit: cd frontend && npx shadcn@latest add <name> --overwrite."
	;;
*.gen.ts | *.gen.tsx)
	deny "Diese Datei ist generiert (api-dtos.md: aus der OpenAPI-Spec des Booking Service). Nicht von Hand editieren – stattdessen neu generieren (npm run generate:api)."
	;;
esac
exit 0
