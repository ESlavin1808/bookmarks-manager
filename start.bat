@echo off
chcp 65001 >nul
title Bookmarks Manager
cd /d "%~dp0"
echo Запуск Bookmarks Manager...
echo.
npm run dev
pause
