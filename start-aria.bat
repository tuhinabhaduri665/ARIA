@echo off
echo ============================================
echo   Starting ARIA...
echo ============================================
echo.
echo  Backend  -> http://localhost:3001
echo  Frontend -> http://localhost:5173
echo.
echo  Press Ctrl+C to stop
echo ============================================
echo.

start "ARIA Server" cmd /k "node server/index.js"
timeout /t 2 /nobreak >nul
cd client
start "ARIA Client" cmd /k "npm run dev"
cd ..

echo Both servers are starting...
echo Open http://localhost:5173 in your browser
pause
