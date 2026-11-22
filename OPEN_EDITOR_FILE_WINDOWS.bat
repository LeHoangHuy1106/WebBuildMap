@echo off
setlocal
cd /d "%~dp0"
echo ==================================================
echo  WORLD MAP BUILDER V41 - OFFLINE FILE MODE
echo  Auto build local asset list (Cars / Bikes / Deco)
echo ==================================================
if not exist "Asset\Sprites" (
 echo [ERROR] Missing Asset\Sprites folder next to this BAT.
 pause
 exit /b 1
)
where py >nul 2>nul
if not errorlevel 1 (set "PY_CMD=py") else (set "PY_CMD=python")
%PY_CMD% scan_assets.py
if errorlevel 1 (
 echo [ERROR] Cannot build local asset list. Verify Python and Assets.
 pause
 exit /b 1
)
echo Opening editor with updated asset_manifest.js...
start "" "%~dp0index.html"
exit /b 0
