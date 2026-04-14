
@echo off
chcp 65001 >nul
title Next.js Dev Server

echo ========================================
echo   启动 Next.js 开发服务器
echo ========================================
echo.

set "NODE_PATH=C:\Program Files\nodejs"
set "PATH=%NODE_PATH%;%PATH%"

echo [1/3] 设置环境变量...
cd /d "%~dp0"

if exist ".env.local" (
    for /f "tokens=1,* delims==" %%a in ('type ".env.local" ^| findstr /v "^#" ^| findstr /v "^$"') do (
        set "%%a=%%b"
        echo 已加载: %%a
    )
)

echo.
echo [2/3] 检查 Node.js...
node --version
if errorlevel 1 (
    echo [错误] Node.js 未找到！
    pause
    exit /b 1
)

set "PORT=5000"

echo.
echo [3/3] 启动服务器...
echo 服务器地址: http://localhost:5000
echo.
echo ========================================
echo.

call node node_modules\tsx\dist\cli.mjs src/server.ts

if errorlevel 1 (
    echo.
    echo [错误] 服务器启动失败！
    pause
    exit /b 1
)

echo.
echo 服务器已停止
pause
