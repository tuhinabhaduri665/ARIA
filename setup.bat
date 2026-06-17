@echo off
echo ============================================
echo   ARIA - Adaptive Responsive AI Assistant
echo   Setup Script
echo ============================================
echo.

echo [1/3] Installing server dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install server dependencies
    pause
    exit /b 1
)

echo.
echo [2/3] Installing client dependencies...
cd client
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install client dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo [3/3] Setup complete!
echo.
echo ============================================
echo  NEXT STEPS:
echo  1. Open .env and add your GROQ_API_KEY
echo     Get one free at: https://console.groq.com
echo  2. Run: start-aria.bat
echo ============================================
echo.
pause
