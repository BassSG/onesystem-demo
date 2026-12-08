@echo off
chcp 65001>nul
cd /d "%~dp0"
echo ==========================================
echo   ONESYSTEM DEMO  -  starting server
echo ==========================================
start "onesystem-demo" cmd /c "node serve.mjs 8100"
timeout /t 2 >nul
start "" "http://localhost:8100/"
