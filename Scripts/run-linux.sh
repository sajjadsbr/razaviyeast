#!/usr/bin/env bash
# Run project on Ubuntu
# Usage: bash Scripts/run-linux.sh

set -euo pipefail

# Use a user-local .NET install when dotnet is not on PATH (common on servers).
if ! command -v dotnet >/dev/null 2>&1 && [ -x "$HOME/.dotnet/dotnet" ]; then
  export DOTNET_ROOT="$HOME/.dotnet"
  export PATH="$HOME/.dotnet:$PATH"
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRONTEND="$ROOT/frontend"
BACKEND="$ROOT/backend"
LOGS="$ROOT/Scripts/logs"

mkdir -p "$LOGS"

if [ ! -d "$FRONTEND" ]; then
  echo "frontend folder not found: $FRONTEND" >&2
  exit 1
fi

# Read ConnectionStrings from appsettings.json
if [ -f "$ROOT/backend/src/RazaviYeast.Api/appsettings.json" ]; then
  CONN_STRING=$(python3 -c "import json; d=json.load(open('$ROOT/backend/src/RazaviYeast.Api/appsettings.json')); print(d.get('ConnectionStrings',{}).get('Default',''))" 2>/dev/null || echo "")
  if [ -n "$CONN_STRING" ]; then
    export ConnectionStrings__Default="$CONN_STRING"
    echo "ConnectionStrings__Default read from appsettings.json" > "$LOGS/env.log"
  else
    echo "ConnectionStrings__Default not found in appsettings.json" > "$LOGS/env.log"
  fi
fi

cd "$FRONTEND"
if [ ! -d node_modules ] || [ ! -f node_modules/.bin/ng ]; then
  echo "Installing frontend dependencies..." > "$LOGS/frontend_install.log"
  npm ci --loglevel=error >> "$LOGS/frontend_install.log" 2>&1
fi
echo "Starting frontend on http://localhost:3000/fa" >> "$LOGS/frontend.log" 2>&1
if [ ! -f "$FRONTEND/node_modules/.bin/ng" ]; then
  echo "ERROR: Angular CLI not found. Run npm ci first." >&2
  exit 1
fi
"$FRONTEND/node_modules/.bin/ng" serve --port 3000 --host 0.0.0.0 >> "$LOGS/frontend.log" 2>&1 &
WEB_PID=$!

API_PID=""
if command -v dotnet >/dev/null 2>&1 && [ -f "$BACKEND/RazaviYeast.slnx" ]; then
  if [ -n "${ConnectionStrings__Default:-}" ]; then
    echo "Starting API on http://localhost:5080" >> "$LOGS/api.log" 2>&1
    (cd "$BACKEND" && dotnet run --project src/RazaviYeast.Api --urls http://localhost:5080) >> "$LOGS/api.log" 2>&1 &
    API_PID=$!
  else
    echo "ConnectionStrings__Default not set; backend will not run." >> "$LOGS/api.log" 2>&1
  fi
fi

cleanup() {
  kill "$WEB_PID" 2>/dev/null || true
  if [ -n "$API_PID" ]; then kill "$API_PID" 2>/dev/null || true; fi
}
trap cleanup EXIT INT TERM

wait "$WEB_PID"