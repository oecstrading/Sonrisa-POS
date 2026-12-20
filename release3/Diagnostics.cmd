@echo off
cd /d "%~dp0"
python -I start.py --check
if errorlevel 1 pause
pause
