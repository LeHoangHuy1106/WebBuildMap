@echo off
setlocal
cd /d "%~dp0"
echo ==================================================
echo  WORLD MAP BUILDER V41 - LIVE ASSET SERVER
echo  Every page load reads Asset/Sprites automatically
echo  Address: http://127.0.0.1:8000/index.html
echo ==================================================
where py >nul 2>nul
if not errorlevel 1 (set "PY_CMD=py") else (set "PY_CMD=python")
%PY_CMD% editor_server.py
if errorlevel 1 (
 echo.
 echo [ERROR] Local editor server failed. Check Python and port 8000.
 pause
)
