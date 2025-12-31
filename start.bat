@echo off
echo ====================================
echo Shayan Quiz Platform - Quick Start
echo ====================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Then run this script again.
    pause
    exit /b 1
)

echo Node.js found!
echo.

echo Installing dependencies...
echo.

echo [1/3] Installing root dependencies...
call npm install
if errorlevel 1 (
    echo Failed to install root dependencies
    pause
    exit /b 1
)

echo [2/3] Installing server dependencies...
cd server
call npm install
if errorlevel 1 (
    echo Failed to install server dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo [3/3] Installing client dependencies...
cd client
call npm install
if errorlevel 1 (
    echo Failed to install client dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo ====================================
echo Installation complete!
echo ====================================
echo.
echo Starting the application...
echo.
echo Frontend will be available at: http://localhost:3000
echo Backend API will be at: http://localhost:5000
echo.
echo Press Ctrl+C to stop the servers
echo.

call npm run dev

pause

