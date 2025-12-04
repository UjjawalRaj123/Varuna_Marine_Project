@echo off
setlocal enabledelayedexpansion
set NODE_PATH=%TEMP%\node-v18.18.0-win-x64
set PATH=%NODE_PATH%;%PATH%

cd /d d:\Varuna_project\frontend
echo Starting Frontend Server on port 3000...
%NODE_PATH%\npm.cmd run dev
