@echo off
REM Set Node.js path from temp
set NODE_PATH=%TEMP%\node-v18.18.0-win-x64
set PATH=%NODE_PATH%;%PATH%

REM Verify Node is available
echo Checking Node.js installation...
%NODE_PATH%\node.exe --version
%NODE_PATH%\npm --version

REM Navigate to backend and install dependencies
echo.
echo ====== INSTALLING BACKEND DEPENDENCIES ======
cd /d d:\Varuna_project\backend
call %NODE_PATH%\npm install

REM Build backend
echo.
echo ====== BUILDING BACKEND ======
call %NODE_PATH%\npm run build

REM Start backend in a new window
echo.
echo ====== STARTING BACKEND SERVER ======
start "Backend Server" cmd /k "cd /d d:\Varuna_project\backend && set PATH=%NODE_PATH%;%%PATH%% && %NODE_PATH%\npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak

REM Navigate to frontend and install dependencies
echo.
echo ====== INSTALLING FRONTEND DEPENDENCIES ======
cd /d d:\Varuna_project\frontend
call %NODE_PATH%\npm install

REM Start frontend in a new window
echo.
echo ====== STARTING FRONTEND SERVER ======
start "Frontend Server" cmd /k "cd /d d:\Varuna_project\frontend && set PATH=%NODE_PATH%;%%PATH%% && %NODE_PATH%\npm run dev"

echo.
echo ====== SERVERS STARTING ======
echo Backend will run on: http://localhost:3001
echo Frontend will run on: http://localhost:3000 (or another port if 3000 is busy)
echo.
pause
