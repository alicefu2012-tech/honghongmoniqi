
@echo off
chcp 65001 >nul
title 安装项目依赖

echo ========================================
echo   项目依赖安装工具
echo ========================================
echo.

echo [1/4] 检查 Node.js...
set "NODE_PATH=C:\Program Files\nodejs"
if not exist "%NODE_PATH%\node.exe" (
    echo [错误] 未找到 Node.js！
    pause
    exit /b 1
)
echo [成功] Node.js 已找到

echo.
echo [2/4] 设置环境变量...
set "PATH=%NODE_PATH%;%PATH%"
echo [成功] 环境变量已设置

echo.
echo [3/4] 检查 npm...
call npm --version >nul 2>&1
if errorlevel 1 (
    echo [错误] npm 不可用！
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set npm_ver=%%i
echo [成功] npm 版本: %npm_ver%

echo.
echo [4/4] 开始安装依赖...
echo.
echo 这可能需要 5-10 分钟，请耐心等待...
echo.
echo ========================================
echo.

cd /d "%~dp0"

if exist node_modules (
    echo 清理旧的 node_modules...
    rmdir /s /q node_modules
)

if exist package-lock.json (
    del /q package-lock.json
)

echo.
echo 正在运行 npm install...
echo.

call npm install

if errorlevel 1 (
    echo.
    echo ========================================
    echo [错误] 依赖安装失败！
    echo ========================================
    pause
    exit /b 1
)

echo.
echo ========================================
echo [成功] 依赖安装完成！
echo ========================================
echo.

if exist node_modules (
    echo node_modules 文件夹已创建
    for /f %%i in ('dir /b node_modules ^| find /c /v ""') do set count=%%i
    echo 已安装 %count% 个包
)

echo.
echo 安装完成！按任意键退出...
pause >nul
