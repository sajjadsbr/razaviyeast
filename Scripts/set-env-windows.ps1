# Set environment variables for RazaviYeast
# Usage: .\Scripts\set-env-windows.ps1

$ErrorActionPreference = 'Stop'

if (-not $env:ConnectionStrings__Default) {
    Write-Host "Setting ConnectionStrings__Default..." -ForegroundColor Cyan
    # Connection string sample for SQL Server LocalDB - change to your real settings
    $env:ConnectionStrings__Default = 'Server=(localdb)\MSSQLLocalDB;Database=RazaviYeast;Trusted_Connection=True;TrustServerCertificate=True'
    Write-Host "ConnectionStrings__Default set." -ForegroundColor Green
}
else {
    Write-Host "ConnectionStrings__Default already set." -ForegroundColor Yellow
}

Write-Host "Environment variables configured." -ForegroundColor Green