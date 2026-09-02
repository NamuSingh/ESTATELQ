@echo off
title ESTATELQ Backend Server
echo ========================================================
echo   ESTATELQ - AI Real Estate Investment Advisor API
echo ========================================================
echo Starting FastAPI Uvicorn Server on http://127.0.0.1:8000
echo Swagger API Docs: http://127.0.0.1:8000/docs
echo.
cd /d "%~dp0"
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
pause
