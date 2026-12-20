@echo off
cd /d "%~dp0"
py -3 Desktop_Register.py %*
if errorlevel 1 pause
