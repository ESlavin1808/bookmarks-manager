@echo off
chcp 65001 >nul
title Bookmarks Manager — добавить

:: Получаем URL из буфера обмена через PowerShell
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "try{$u=Get-Clipboard -Format Text; if($u -match '^https?://'){[System.Uri]::EscapeDataString($u)}else{''}}catch{''}"`) do set "encoded=%%i"

if "%encoded%"=="" (
  echo [ERR] Буфер обмена не содержит URL (http:// или https://)
  pause
  exit /b 1
)

:: Открываем приложение
start "" "http://localhost:5173/?mini=1&add=1&url=%encoded%"
