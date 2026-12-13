# Run project on Windows
# Usage: powershell -ExecutionPolicy Bypass -File Scripts/run-windows.ps1

$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root 'frontend'
$backend = Join-Path $root 'backend'
$logs = Join-Path $root 'Scripts\logs'

New-Item -ItemType Directory -Path $logs -Force | Out-Null

Write-Host "=== RazaviYeast Run Script ===" -ForegroundColor Cyan
Write-Host "Root: $root" -ForegroundColor Gray
Write-Host "Frontend: $frontend" -ForegroundColor Gray
Write-Host "Backend: $backend" -ForegroundColor Gray
Write-Host ""

if (-not (Test-Path $frontend)) {
    Write-Host "ERROR: frontend folder not found: $frontend" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Run set-env script if it exists
$setEnvScript = Join-Path $root 'Scripts\set-env-windows.ps1'
if (Test-Path $setEnvScript) {
    Write-Host "Running set-env-windows.ps1..." -ForegroundColor Cyan
    try {
        & $setEnvScript
    }
    catch {
        Write-Host "WARNING: set-env-windows.ps1 failed: $_" -ForegroundColor Yellow
    }
}

# Read ConnectionStrings from appsettings.json
$appsettings = Join-Path $root 'backend\src\RazaviYeast.Api\appsettings.json'
if (Test-Path $appsettings) {
    try {
        $connString = (Get-Content $appsettings | ConvertFrom-Json).ConnectionStrings.Default
        if ($connString) {
            $env:ConnectionStrings__Default = $connString
            "ConnectionStrings__Default read from appsettings.json" | Out-File "$logs\env.log" -Encoding utf8
            Write-Host "ConnectionStrings__Default read from appsettings.json" -ForegroundColor Green
        }
        else {
            "ConnectionStrings__Default not found in appsettings.json" | Out-File "$logs\env.log" -Encoding utf8
            Write-Host "WARNING: ConnectionStrings__Default not found in appsettings.json" -ForegroundColor Yellow
        }
    }
    catch {
        Write-Host "ERROR reading appsettings.json: $_" -ForegroundColor Red
    }
}
else {
    "appsettings.json not found" | Out-File "$logs\env.log" -Encoding utf8
    Write-Host "ERROR: appsettings.json not found" -ForegroundColor Red
}

Push-Location $frontend
$ngCmd = Join-Path $frontend 'node_modules\.bin\ng.cmd'
if (-not (Test-Path (Join-Path $frontend 'node_modules')) -or -not (Test-Path $ngCmd)) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
    npm ci --loglevel=error > "$logs\frontend_install.log" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: npm ci failed. Check $logs\frontend_install.log" -ForegroundColor Red
        Pop-Location
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "Frontend dependencies installed." -ForegroundColor Green
}
Pop-Location

Write-Host "Starting frontend on http://localhost:3000" -ForegroundColor Green
$ngCmd = Join-Path $frontend 'node_modules\.bin\ng.cmd'
if (-not (Test-Path $ngCmd)) {
    Write-Host "ERROR: Angular CLI not found at $ngCmd. Run npm ci first." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
$web = Start-Process -FilePath $ngCmd -ArgumentList 'serve --port 3000 --host 0.0.0.0' -WorkingDirectory $frontend -PassThru -NoNewWindow -RedirectStandardOutput "$logs\frontend.log" -RedirectStandardError "$logs\frontend_error.log"

if (-not $web) {
    Write-Host "ERROR: Failed to start frontend." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
$api = $null
if ($dotnet -and (Test-Path (Join-Path $backend 'RazaviYeast.slnx'))) {
    if (-not $env:ConnectionStrings__Default) {
        "ConnectionStrings__Default not set; backend will not run." | Out-File "$logs\api.log" -Encoding utf8
        Write-Host "WARNING: ConnectionStrings__Default not set; backend will not run." -ForegroundColor Yellow
    }
    else {
        Write-Host "Starting API on http://localhost:5080" -ForegroundColor Green
        $api = Start-Process -FilePath 'dotnet' -ArgumentList 'run --project src/RazaviYeast.Api --urls http://localhost:5080' -WorkingDirectory $backend -PassThru -NoNewWindow -RedirectStandardOutput "$logs\api.log" -RedirectStandardError "$logs\api_error.log"
        if (-not $api) {
            Write-Host "ERROR: Failed to start API." -ForegroundColor Red
        }
    }
}
else {
    if (-not $dotnet) { Write-Host "WARNING: dotnet not found; backend will not run." -ForegroundColor Yellow }
    if (-not (Test-Path (Join-Path $backend 'RazaviYeast.slnx'))) { Write-Host "WARNING: RazaviYeast.slnx not found; backend will not run." -ForegroundColor Yellow }
}

Write-Host ""
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:5080" -ForegroundColor Cyan
Write-Host "Logs:     $logs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop. Press Enter to exit this window." -ForegroundColor Yellow

try {
    Wait-Process -Id $web.Id
}
catch {
    Write-Host "Process ended." -ForegroundColor Gray
}
finally {
    if ($web -and -not $web.HasExited) { Stop-Process -Id $web.Id -ErrorAction SilentlyContinue }
    if ($api -and -not $api.HasExited) { Stop-Process -Id $api.Id -ErrorAction SilentlyContinue }
}

Read-Host "Press Enter to exit"