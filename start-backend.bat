@echo off
setlocal enabledelayedexpansion
set NODE_PATH=%TEMP%\node-v18.18.0-win-x64
set PATH=%NODE_PATH%;%PATH%

cd /d d:\Varuna_project\backend
echo Starting Backend Server on port 3001...
%NODE_PATH%\npm.cmd run dev
