@echo off
setlocal
powershell.exe -NoProfile -File "%~dp0Install_OECS_POS.ps1"
if errorlevel 1 (echo Installation failed. & pause & exit /b 1)
