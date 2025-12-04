@echo off
REM Fuel EU Maritime Platform - Complete Setup Script (Windows)

echo.
echo Fuel EU Maritime Compliance Platform - Setup
echo ================================================
echo.

REM Check for Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js not found. Please install Node.js 18+ first.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i

echo Node.js %NODE_VERSION%
echo npm %NPM_VERSION%

REM Backend Setup
echo.
echo Package: Setting up Backend...
cd backend

if not exist "node_modules" (
    echo   Installing dependencies...
    call npm install
)

if not exist ".env" (
    echo   Creating .env file...
    copy .env.example .env
)

echo Backend ready

REM Frontend Setup
cd ..\frontend

if not exist "node_modules" (
    echo   Installing dependencies...
    call npm install
)

if not exist ".env" (
    echo   Creating .env file...
    copy .env.example .env
)

echo Frontend ready

echo.
echo Success: Setup Complete!
echo.
echo Next steps:
echo 1. Ensure PostgreSQL is running
echo 2. Create database: createdb fuel_eu
echo 3. In backend directory: npm run migrate and npm run seed
echo 4. Start backend: cd backend and npm run dev
echo 5. In new terminal, start frontend: cd frontend and npm run dev
echo 6. Open http://localhost:3000
echo.
pause
