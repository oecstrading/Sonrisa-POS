@echo off
cd /d "%~dp0"
python -I start.py --install
if errorlevel 1 pause
