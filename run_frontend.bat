@echo off
title ESTATELQ Frontend Web App
echo ========================================================
echo   ESTATELQ - AI Real Estate Web Application
echo ========================================================
echo Starting Vite Dev Server on http://localhost:5173
echo.
cd /d "%~dp0\frontend"
node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run dev
pause
