@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Please install Node.js 24 first. & pause & exit /b 1)
curl.exe --noproxy "*" -sf http://127.0.0.1:4179/ >nul 2>&1 && (start "" http://127.0.0.1:4179/ & exit /b)
start "" /b node server.mjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:4179/
echo GitLife running. Close this window to stop.
pause >nul
