@echo off
title ESTATELQ Platform Launcher
echo ========================================================
echo   ESTATELQ - Launching Full-Stack AI Platform
echo ========================================================
echo.
echo [1/2] Starting Backend API Server in new window...
start "ESTATELQ Backend" cmd /k "%~dp0run_backend.bat"

echo [2/2] Starting Frontend Web App in new window...
start "ESTATELQ Frontend" cmd /k "%~dp0run_frontend.bat"

echo.
echo ========================================================
echo   Both services are launching:
echo   - Backend:  http://127.0.0.1:8000
echo   - Frontend: http://localhost:5173
echo ========================================================
timeout /t 3 >nul
start http://localhost:5173
