#!/usr/bin/env sh
set -u

FRONTEND_URL="${FRONTEND_URL:-http://localhost:3000}"
BACKEND_URL="${BACKEND_URL:-http://127.0.0.1:8000/}"

check_url() {
  label="$1"
  url="$2"
  if command -v curl >/dev/null 2>&1 && curl --fail --silent --show-error --max-time 8 "$url" >/dev/null; then
    printf '[OK] %s %s\n' "$label" "$url"
  else
    printf '[FAIL] %s %s\n' "$label" "$url"
  fi
}

check_url "Frontend" "$FRONTEND_URL"
check_url "Backend root" "$BACKEND_URL"
