@echo off
echo ============================================
echo    AI Chat Avatar Feature Setup
echo ============================================
echo.

echo Installing frontend dependencies...
cd frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Error: Frontend installation failed
    pause
    exit /b 1
)
cd ..

echo.
echo Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Error: Backend installation failed
    pause
    exit /b 1
)
cd ..

echo.
echo ============================================
echo    Setup Complete!
echo ============================================
echo.
echo Next steps:
echo 1. Create backend/.env file with your API keys:
echo    OPENAI_API_KEY=your_openai_key_here
echo    ELEVENLABS_API_KEY=your_elevenlabs_key_here
echo.
echo 2. Start the backend server:
echo    cd backend
echo    npm start
echo.
echo 3. In a new terminal, start the frontend:
echo    cd frontend  
echo    npm run dev
echo.
echo 4. Open http://localhost:5173 in your browser
echo.
pause
