#!/usr/bin/env bash
# اجرای پروژه در ابونتو
# استفاده: bash Scripts/run-linux.sh

set -euo pipefail

# først پیکربندی محیط
bash "$(dirname \"${BASH_SOURCE[0]}\")/set-env-linux.sh\" >/dev/null 2>&1 || true

ROOT="$(cd \"$(dirname \"${BASH_SOURCE[0]}\")/..\" && pwd)\"
FRONTEND=\"$ROOT/frontend\"
BACKEND=\"$ROOT/backend\"
LOGS=\"$ROOT/Scripts/logs\"

mkdir -p \"$LOGS\"

if [ ! -d \"$FRONTEND\" ]; then
  echo \"پوشه frontend پیدا نشد: $FRONTEND\" >&2
  exit 1
fi

cd \"$FRONTEND\"
if [ ! -d node_modules ]; then
  echo \"نصب وابستگی‌های فرانت‌اند...\" > \"$LOGS/frontend_install.log\"
  npm ci >> \"$LOGS/frontend_install.log\" 2>&1
fi

echo \"راه‌اندازی فرانت‌اند روی http://localhost:3000/fa\" >> \"$LOGS/frontend.log\" 2>&1
npm start -- --port 3000 --host 0.0.0.0 --allowed-hosts localhost,127.0.0.1 >> \"$LOGS/frontend.log\" 2>&1 &
WEB_PID=$!

API_PID=\"\"
if command -v dotnet >/dev/null 2>&1 && [ -f \"$BACKEND/RazaviYeast.sln\" ]; then
  if [ -n \"${ConnectionStrings__Default:-}\" ]; then
    echo \"راه‌اندازی API روی http://localhost:5080\" >> \"$LOGS/api.log\" 2>&1
    (cd \"$BACKEND\" && dotnet run --project src/RazaviYeast.Api --urls http://localhost:5080) >> \"$LOGS/api.log\" 2>&1 &
    API_PID=$!
  else
    echo \"متغیر ConnectionStrings__Default تنظیم نشده است؛ بک‌اند اجرا نمی‌شود.\" >> \"$LOGS/api.log\" 2>&1
  fi
fi

cleanup() {
  kill \"$WEB_PID\" 2>/dev/null || true
  if [ -n \"$API_PID\" ]; then kill \"$API_PID\" 2>/dev/null || true; fi
}
trap cleanup EXIT INT TERM

wait \"$WEB_PID\"