@echo off
cd /d "%~dp0"
python register.py
if errorlevel 1 pause
