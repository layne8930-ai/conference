@echo off
chcp 65001 >nul
echo ========================================
echo   会议管理系统 v1.0 启动中...
echo ========================================

echo [1/3] 启动后端服务 (端口 3333)...
start "Backend - 后端" cmd /k "cd /d "%~dp0backend" && npm install && npm run setup && npm run dev"

echo 等待后端就绪...
timeout /t 5 /nobreak >nul

echo [2/3] 启动用户端 (端口 4444)...
start "Frontend - 用户端" cmd /k "cd /d "%~dp0frontend" && npm install && npm run dev"

timeout /t 2 /nobreak >nul

echo [3/3] 启动管理后台 (端口 4445)...
start "Admin - 管理后台" cmd /k "cd /d "%~dp0admin" && npm install && npm run dev"

echo.
echo ========================================
echo   启动完成！
echo   用户端:   http://localhost:4444
echo   管理后台: http://localhost:4445
echo   后端 API: http://localhost:3333
echo   用户账号: admin123 / 123456
echo   管理账号: admin / admin123
echo ========================================
