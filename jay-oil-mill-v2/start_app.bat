@echo off
echo Starting Jay Oil Mill App with Google Drive Auto-Sync...
cd /d "%~dp0"
start /min python -m http.server 8000
timeout /t 1 /nobreak >nul
start "" "http://localhost:8000/index.html"
exit
