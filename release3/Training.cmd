@echo off
cd /d "%~dp0"
python -I start.py --training
if errorlevel 1 pause
