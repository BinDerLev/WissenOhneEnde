@echo off
rem Startet den lokalen Uebungs-Builder mit der Oberflaeche und der Katalog-API.
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Installiere Node.js von https://nodejs.org und starte das Skript erneut.
  pause
  exit /b 1
)
node "%~dp0exercise-builder-server.cjs" %*
if errorlevel 1 pause
