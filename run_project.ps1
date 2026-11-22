# PulseBI PowerShell Launcher
Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host "               PULSEBI - AI BUSINESS INTELLIGENCE PLATFORM                    " -ForegroundColor Cyan
Write-Host "         Enterprise Predictive Analytics & Business Intelligence               " -ForegroundColor Cyan
Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location -Path $PSScriptRoot

Write-Host "[1/3] Verifying Python runtime..." -ForegroundColor Yellow
$py = Get-Command python -ErrorAction SilentlyContinue
if (-not $py) {
    Write-Host "[ERROR] Python is not installed or not in system PATH!" -ForegroundColor Red
    exit 1
}

Write-Host "[2/3] Verifying enterprise dataset..." -ForegroundColor Yellow
if (-not (Test-Path "backend\data\enterprise_sales_data.csv")) {
    Write-Host "Generating baseline dataset..." -ForegroundColor Yellow
    python backend\generator.py
}

Write-Host "[3/3] Starting PulseBI Full-Stack Application on http://localhost:8000..." -ForegroundColor Green
Write-Host ""
Write-Host "Access Dashboard: http://localhost:8000" -ForegroundColor White
Write-Host "Access API Docs:  http://localhost:8000/docs" -ForegroundColor White
Write-Host "Press Ctrl+C to terminate server." -ForegroundColor Gray
Write-Host ""

Start-Process "http://localhost:8000"
python backend\main.py
