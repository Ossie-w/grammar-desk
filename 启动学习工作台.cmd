@echo off
cd /d "%~dp0"
set "TEMP=%CD%\cache"
set "TMP=%TEMP%"
node server.mjs --open
if errorlevel 1 pause
