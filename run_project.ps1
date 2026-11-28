# PulseBI PowerShell Launcher
# Run as: powershell -ExecutionPolicy Bypass -File .\run_project.ps1
# Or simply double-click run_project.bat

Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host "               PULSEBI - AI BUSINESS INTELLIGENCE PLATFORM                    " -ForegroundColor Cyan
Write-Host "         Enterprise Predictive Analytics & Business Intelligence               " -ForegroundColor Cyan
Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location -Path $PSScriptRoot

Write-Host "[1/3] Verifying Python runtime..." -ForegroundColor Yellow
$py = Get-Command python -ErrorAction SilentlyContinue
$pyCmd = if ($py) { "python" } else { "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" }

Write-Host "[2/3] Verifying enterprise dataset..." -ForegroundColor Yellow
if (-not (Test-Path "backend\data\enterprise_sales_data.csv")) {
    Write-Host "Generating baseline dataset..." -ForegroundColor Yellow
    & $pyCmd backend\generator.py
}

Write-Host "[3/3] Starting PulseBI Full-Stack Application on http://localhost:8000..." -ForegroundColor Green
Write-Host ""
Write-Host "Access Dashboard: http://localhost:8000" -ForegroundColor White
Write-Host "Access API Docs:  http://localhost:8000/docs" -ForegroundColor White
Write-Host "Press Ctrl+C to terminate server." -ForegroundColor Gray
Write-Host ""

# Open browser after server initialization (3 second delay to prevent connection refused)
Start-Job -ScriptBlock { Start-Sleep -Seconds 3; Start-Process "http://localhost:8000" } | Out-Null
& $pyCmd backend\main.py
