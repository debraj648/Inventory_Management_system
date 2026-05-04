@echo off
title IMS - Inventory Management System
color 0A

echo ==========================================
echo   Inventory Management System - Startup
echo ==========================================
echo.

:: Start the backend server
echo Starting IMS Server...
echo.

:: Wait 2 seconds then open browser
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3000"

:: Run the server (keeps this window open)
cd /d D:\inventory-management-system\backend
node server.js
