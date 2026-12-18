@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -File ".\publish.ps1"
pause
