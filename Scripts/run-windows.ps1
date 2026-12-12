# Run project on Windows
# Usage: powershell -ExecutionPolicy Bypass -File Scripts/run-windows.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root 'frontend'
$backend = Join-Path $root 'backend'
$logs = Join-Path $root 'Scripts\logs'

New-Item -ItemType Directory -Path $logs -Force | Out-Null

if (-not (Test-Path $frontend)) {
    throw "frontend folder not found: $frontend"
}

# Read ConnectionStrings from appsettings.json
$appsettings = Join-Path $root 'backend\src\RazaviYeast.Api\appsettings.json'
if (Test-Path $appsettings) {
    $connString = (Get-Content $appsettings | ConvertFrom-Json).ConnectionStrings.Default
    if ($connString) {
        $env:ConnectionStrings__Default = $connString
        "ConnectionStrings__Default read from appsettings.json" | Out-File "$logs\env.log" -Encoding utf8
    }
    else {
        "ConnectionStrings__Default not found in appsettings.json" | Out-File "$logs\env.log" -Encoding utf8
    }
}
else {
    "appsettings.json not found" | Out-File "$logs\env.log" -Encoding utf8
}

Push-Location $frontend
if (-not (Test-Path (Join-Path $frontend 'node_modules'))) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
    npm ci --loglevel=error > "$logs\frontend_install.log" 2>&1
}
Pop-Location

Write-Host "Starting frontend on http://localhost:3000" -ForegroundColor Green
$web = Start-Process -FilePath 'npm.cmd' -ArgumentList 'start -- --port 3000 --host 0.0.0.0' -WorkingDirectory $frontend -PassThru -NoNewWindow -RedirectStandardOutput "$logs\frontend.log" -RedirectStandardError "$logs\frontend_error.log"

$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
$api = $null
if ($dotnet -and (Test-Path (Join-Path $backend 'RazaviYeast.slnx'))) {
    if (-not $env:ConnectionStrings__Default) {
        "ConnectionStrings__Default not set; backend will not run." | Out-File "$logs\api.log" -Encoding utf8
    }
    else {
        Write-Host "Starting API on http://localhost:5080" -ForegroundColor Green
        $api = Start-Process -FilePath 'dotnet' -ArgumentList 'run --project src/RazaviYeast.Api --urls http://localhost:5080' -WorkingDirectory $backend -PassThru -NoNewWindow -RedirectStandardOutput "$logs\api.log" -RedirectStandardError "$logs\api_error.log"
    }
}

Write-Host "Press Ctrl+C to stop." -ForegroundColor Cyan
try {
    Wait-Process -Id $web.Id
}
finally {
    if ($web -and -not $web.HasExited) { Stop-Process -Id $web.Id -ErrorAction SilentlyContinue }
    if ($api -and -not $api.HasExited) { Stop-Process -Id $api.Id -ErrorAction SilentlyContinue }
}