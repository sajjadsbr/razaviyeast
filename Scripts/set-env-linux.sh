#!/usr/bin/env bash
# Set environment variables for RazaviYeast
# Usage: bash Scripts/set-env-linux.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ -z "${ConnectionStrings__Default:-}" ]; then
    echo "Setting ConnectionStrings__Default..." > "$ROOT/Scripts/logs/setenv.log"
    # Connection string sample for SQL Server LocalDB - change to your real settings
    export ConnectionStrings__Default='Server=(localdb)\MSSQLLocalDB;Database=RazaviYeast;Trusted_Connection=True;TrustServerCertificate=True'
    echo "ConnectionStrings__Default set." >> "$ROOT/Scripts/logs/setenv.log"
else
    echo "ConnectionStrings__Default already set." >> "$ROOT/Scripts/logs/setenv.log"
fi

echo "Environment variables configured." >> "$ROOT/Scripts/logs/setenv.log"