@echo off
cd /d "%~dp0"
python -I start.py 
if errorlevel 1 pause
