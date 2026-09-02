# ESTATELQ PowerShell Launcher
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  ESTATELQ - Launching Full-Stack AI Platform" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Cyan

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Start Backend in new process
Write-Host "`n[1/2] Starting Backend API Server (port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ScriptDir'; python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"

# 2. Start Frontend in new process
Write-Host "[2/2] Starting Frontend Web App (port 5173)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ScriptDir\frontend'; node 'C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js' run dev"

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"
Write-Host "`nPlatform launched at http://localhost:5173" -ForegroundColor Cyan
