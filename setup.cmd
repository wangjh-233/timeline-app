@echo off
REM ============================================
REM  TimeLine - Setup Script for Windows
REM  中文: TimeLine 项目安装脚本
REM ============================================
setlocal enabledelayedexpansion

echo.
echo  ============================================
echo   TimeLine - Visual Timeline Manager
echo   Setup Script / 安装脚本
echo  ============================================
echo.

REM --- Check Node.js ---
echo [1/4] Checking Node.js installation...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] Node.js is not installed.
    echo   Please install Node.js from: https://nodejs.org/
    echo   Minimum version: 18.x
    pause
    exit /b 1
)

node -e "var v=process.version.slice(1).split('.')[0];if(+v<18){process.exit(1)}" >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] Node.js version must be >= 18.
    echo   Current version:
    node -v
    pause
    exit /b 1
)
echo   [OK] Node.js found:
node -v
echo.

REM --- Check npm ---
echo [2/4] Checking npm...
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] npm is not installed.
    pause
    exit /b 1
)
echo   [OK] npm found:
call npm -v
echo.

REM --- Install dependencies ---
echo [3/4] Installing dependencies...
echo   This may take a few minutes...
call npm install
if %errorlevel% neq 0 (
    echo.
    echo   [ERROR] npm install failed.
    echo   Please check your network connection and try again.
    echo   You may try: npm config set registry https://registry.npmjs.org/
    pause
    exit /b 1
)
echo   [OK] Dependencies installed.
echo.

REM --- Build verification ---
echo [4/4] Verifying build...
call npx tsc -b --noEmit
if %errorlevel% neq 0 (
    echo   [WARNING] TypeScript type check found issues.
    echo   The project may still work, but please review the errors above.
    echo.
) else (
    echo   [OK] TypeScript type check passed.
)

call npm run build
if %errorlevel% neq 0 (
    echo   [ERROR] Build failed.
    echo   Please check the error messages above.
    pause
    exit /b 1
)
echo   [OK] Build successful.
echo.

REM --- Final message ---
echo  ============================================
echo    Setup Complete! / 安装完成!
echo  ============================================
echo.
echo   Quick Start / 快速开始:
echo   ------------------------
echo   Development server:  npm run dev
echo   Electron dev mode:   npm run electron:dev
echo   Package for Windows: npm run electron:dist
echo.
echo   Open in browser:     http://localhost:5173
echo.
pause
