#!/usr/bin/env bash
# تنظیم متغیرهای محیطی برای RazaviYeast
# استفاده: bash Scripts/set-env-linux.sh

set -euo pipefail

ROOT="$(cd \"$(dirname \"${BASH_SOURCE[0]}\")/..\" && pwd)\""

if [ -z "${ConnectionStrings__Default:-}" ]; then
    echo 'Setting ConnectionStrings__Default...' > "$ROOT/Scripts/logs/setenv.log"
    # نمونه اتصال برای SQL Server LocalDB - تغییر دهید به تنظیمات واقعی شما
    export ConnectionStrings__Default='Server=(localdb)\MSSQLLocalDB;Database=RazaviYeast;Trusted_Connection=True;TrustServerCertificate=True'
    echo 'ConnectionStrings__Default set.' >> "$ROOT/Scripts/logs/setenv.log"
else
    echo 'ConnectionStrings__Default already set.' >> "$ROOT/Scripts/logs/setenv.log"
fi

echo 'Environment variables configured.' >> "$ROOT/Scripts/logs/setenv.log"