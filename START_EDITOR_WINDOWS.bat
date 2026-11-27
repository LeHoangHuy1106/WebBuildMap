@echo off
setlocal
cd /d "%~dp0"
echo ==================================================
echo  WORLD MAP BUILDER V54 - LIVE ASSET SERVER
echo  Every page load reads Asset/Sprites automatically
echo  Address: http://127.0.0.1:8054/index.html
echo ==================================================
set "MAP_PYTHON="
py --version >nul 2>nul
if not errorlevel 1 set "MAP_PYTHON=py"
if not defined MAP_PYTHON (
 python --version >nul 2>nul
 if not errorlevel 1 set "MAP_PYTHON=python"
)
if not defined MAP_PYTHON (
 for /f "delims=" %%P in ('powershell.exe -NoProfile -Command "Get-Item -Path ($env:ProgramFiles + '\WindowsApps\OpenAI.CodexPrimaryRuntime*\dependencies\python\python.exe') -ErrorAction SilentlyContinue ^| Sort-Object FullName -Descending ^| Select-Object -First 1 -ExpandProperty FullName"') do set "MAP_PYTHON=%%P"
)
if not defined MAP_PYTHON (
 echo [ERROR] Python runtime not found. Install Python 3 to start the editor.
 pause
 exit /b 1
)
"%MAP_PYTHON%" editor_server.py
if errorlevel 1 (
 echo.
 echo [ERROR] Local editor server failed. Check Python and port 8054.
 pause
)
