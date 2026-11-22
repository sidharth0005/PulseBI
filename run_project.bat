@echo off
TITLE PulseBI Platform - Enterprise AI Analytics
COLOR 0B

echo ===============================================================================
echo                PULSEBI - AI BUSINESS INTELLIGENCE PLATFORM
echo         Enterprise Predictive Analytics & Business Intelligence
echo ===============================================================================
echo.

cd /d "%~dp0"

echo [1/3] Checking Python runtime environment...
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python is not installed or not in PATH! Please install Python 3.10+.
    pause
    exit /b 1
)

echo [2/3] Checking enterprise dataset...
if not exist "backend\data\enterprise_sales_data.csv" (
    echo Generating realistic enterprise transactional dataset...
    python backend\generator.py
)

echo [3/3] Launching PulseBI Full-Stack Server on http://localhost:8000...
echo.
echo -------------------------------------------------------------------------------
echo Access PulseBI Dashboard: http://localhost:8000
echo Access Swagger API Docs:  http://localhost:8000/docs
echo Press Ctrl+C to stop the server anytime.
echo -------------------------------------------------------------------------------
echo.

start http://localhost:8000
python backend\main.py

pause
