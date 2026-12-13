# اجرای پروژه در ویندوز
# استفاده: powershell -ExecutionPolicy Bypass -File Scripts/run-windows.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root 'frontend'
$backend = Join-Path $root 'backend'

if (-not (Test-Path $frontend)) {
    throw "پوشه frontend پیدا نشد: $frontend"
}

Push-Location $frontend
if (-not (Test-Path (Join-Path $frontend 'node_modules'))) {
    Write-Host 'نصب وابستگی‌های فرانت‌اند...' -ForegroundColor Cyan
    npm ci
}

Write-Host 'راه‌اندازی فرانت‌اند روی http://localhost:3000/fa' -ForegroundColor Green
$web = Start-Process -FilePath 'npx.cmd' -ArgumentList 'ng serve --port 3000 --host 0.0.0.0 --allowed-hosts localhost,127.0.0.1' -PassThru -NoNewWindow
Pop-Location

$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
if ($dotnet -and (Test-Path (Join-Path $backend 'RazaviYeast.slnx'))) {
    if (-not $env:ConnectionStrings__Default) {
        Write-Host 'متغیر ConnectionStrings__Default تنظیم نشده است؛ بک‌اند اجرا نمی‌شود.' -ForegroundColor Yellow
    }
    else {
        Push-Location $backend
        Write-Host 'راه‌اندازی API روی http://localhost:5080' -ForegroundColor Green
        $api = Start-Process -FilePath 'dotnet' -ArgumentList 'run --project src/RazaviYeast.Api --urls http://localhost:5080' -PassThru -NoNewWindow
        Pop-Location
    }
}

Write-Host 'برای توقف، Ctrl+C را بزنید.'
try {
    Wait-Process -Id $web.Id
}
finally {
    if ($api -and -not $api.HasExited) { Stop-Process -Id $api.Id -ErrorAction SilentlyContinue }
}
