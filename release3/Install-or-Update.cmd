@echo off
cd /d "%~dp0"
python -I update.py
if errorlevel 1 pause
