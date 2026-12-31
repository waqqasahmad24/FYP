@echo off
setlocal
title NakshaAI Launcher
color 0A

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"

echo ========================================================
echo   NakshaAI - Starting Backend, AI Service ^& Frontend
echo ========================================================
echo.

REM 0. Clear any stale listeners on ports 5000, 8000, 3000
echo [0/4] Clearing stale processes on ports 5000, 8000, 3000...
powershell -NoProfile -Command "foreach ($p in 5000,8000,3000) { Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }"

REM 1. Start Node.js + Express Backend (Port 5000)
echo [1/4] Starting Node.js Backend (http://localhost:5000)...
start "NakshaAI - Backend (5000)" cmd /k "cd /d "%ROOT_DIR%\backend" && npm run dev"

REM 2. Start Python FastAPI AI Service (Port 8000)
echo [2/4] Starting Python FastAPI AI Service (http://127.0.0.1:8000)...
if exist "%ROOT_DIR%\ai-model\.venv\Scripts\uvicorn.exe" (
    start "NakshaAI - AI Service (8000)" cmd /k "cd /d "%ROOT_DIR%\ai-model" && .venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload"
) else (
    echo [WARN] ai-model\.venv not found. Falling back to system python...
    start "NakshaAI - AI Service (8000)" cmd /k "cd /d "%ROOT_DIR%\ai-model" && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"
)

REM 3. Start React + Vite Frontend (Port 3000)
echo [3/4] Starting React Frontend (http://localhost:3000)...
start "NakshaAI - Frontend (3000)" cmd /k "cd /d "%ROOT_DIR%\frontend" && npm run dev"

REM 4. Wait until services are responding before opening browser
echo [4/4] Waiting for all services to become ready...
powershell -NoProfile -Command ^
  "$urls = @('http://localhost:5000/', 'http://127.0.0.1:8000/health', 'http://localhost:3000/');" ^
  "foreach ($u in $urls) {" ^
  "  $ok = $false;" ^
  "  for ($i = 0; $i -lt 30; $i++) {" ^
  "    try { $r = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500) { $ok = $true; break } } catch { Start-Sleep -Milliseconds 1000 }" ^
  "  }" ^
  "  if ($ok) { Write-Host ('  [OK] ' + $u) -ForegroundColor Green } else { Write-Host ('  [WARN] ' + $u + ' took too long') -ForegroundColor Yellow }" ^
  "}"

echo.
echo ========================================================
echo   Opening live web app at http://localhost:3000
echo   Keep the 3 service windows open while using NakshaAI.
echo ========================================================
start "" "http://localhost:3000"

timeout /t 4 >nul
exit /b 0
