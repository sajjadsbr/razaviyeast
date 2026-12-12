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
        Write-Host "ConnectionStrings__Default read from appsettings.json" -ForegroundColor Green | Out-File "$logs\env.log" -Encoding utf8
    }
    else {
        Write-Host "ConnectionStrings__Default not found in appsettings.json" -ForegroundColor Yellow | Out-File "$logs\env.log" -Encoding utf8
    }
}
else {
    Write-Host "appsettings.json not found" -ForegroundColor Red | Out-File "$logs\env.log" -Encoding utf8
}

Push-Location $frontend
if (-not (Test-Path (Join-Path $frontend 'node_modules'))) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
    npm ci > "$logs\frontend_install.log" 2>&1
}
Pop-Location

Write-Host "Starting frontend on http://localhost:3000/fa" -ForegroundColor Green
$web = Start-Process -FilePath 'npx.cmd' -ArgumentList 'ng serve --port 3000 --host 0.0.0.0 --allowed-hosts localhost,127.0.0.1' -PassThru -NoNewWindow > "$logs\frontend.log" 2>&1
Pop-Location

$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
if ($dotnet -and (Test-Path (Join-Path $backend 'RazaviYeast.sln'))) {
    if (-not $env:ConnectionStrings__Default) {
        Write-Host "ConnectionStrings__Default not set; backend will not run." -ForegroundColor Yellow | Out-File "$logs\api.log" -Encoding utf8
    }
    else {
        Push-Location $backend
        Write-Host "Starting API on http://localhost:5080" -ForegroundColor Green
        $api = Start-Process -FilePath 'dotnet' -ArgumentList 'run --project src/RazaviYeast.Api --urls http://localhost:5080' -PassThru -NoNewWindow > "$logs\api.log" 2>&1
        Pop-Location
    }
}

Write-Host "Press Ctrl+C to stop." -ForegroundColor Cyan
try {
    Wait-Process -Id $web.Id
}
finally {
    if ($api -and -not $api.HasExited) { Stop-Process -Id $api.Id -ErrorAction SilentlyContinue }
}