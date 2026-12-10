@echo off
cd /d "%~dp0"
if not exist "node_modules\electron" (
  echo Installing Electron desktop runtime... Please wait.
  call npm install
)
echo Launching MTL Inventory Management System Desktop App...
call npm start
