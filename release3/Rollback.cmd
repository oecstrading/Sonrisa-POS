@echo off
cd /d "%~dp0"
python -I update.py --rollback
if errorlevel 1 pause
