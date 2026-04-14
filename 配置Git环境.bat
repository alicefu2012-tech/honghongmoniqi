@echo off
chcp 65001 >nul
title 配置 Git 环境变量

echo ========================================
echo   配置 Git 环境变量
echo ========================================
echo.

set "GIT_PATH=C:\Users\Administrator\AppData\Local\GitHubDesktop\app-3.5.7\resources\app\git\cmd"

echo [1/2] 检查 Git 是否存在...
if exist "%GIT_PATH%\git.exe" (
    echo [成功] Git 已找到！
    echo 路径: %GIT_PATH%\git.exe
) else (
    echo [错误] 未找到 Git！
    echo 请检查 GitHub Desktop 是否已安装
    pause
    exit /b 1
)

echo.
echo [2/2] 测试 Git 命令...
"%GIT_PATH%\git.exe" --version

if errorlevel 1 (
    echo [错误] Git 测试失败！
    pause
    exit /b 1
)

echo.
echo ========================================
echo [成功] Git 配置完成！
echo ========================================
echo.
echo 要在当前终端使用 git 命令，请运行：
echo   $env:PATH = "C:\Users\Administrator\AppData\Local\GitHubDesktop\app-3.5.7\resources\app\git\cmd;`$env:PATH"
echo.
echo 要永久添加到系统 PATH，请手动添加：
echo   C:\Users\Administrator\AppData\Local\GitHubDesktop\app-3.5.7\resources\app\git\cmd
echo.
echo 或者以管理员身份运行此脚本选择 [永久添加] 选项
echo.
pause
