@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 Start_Sonrisa_PWA.py
) else (
  python Start_Sonrisa_PWA.py
)
if errorlevel 1 pause
