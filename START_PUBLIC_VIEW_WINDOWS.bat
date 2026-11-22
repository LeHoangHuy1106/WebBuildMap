@echo off
cd /d "%~dp0"
py editor_server.py --public --port 8080
pause
