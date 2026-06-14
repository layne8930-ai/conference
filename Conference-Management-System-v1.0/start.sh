#!/bin/bash
echo "========================================"
echo "  会议管理系统 v1.0 启动中..."
echo "========================================"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "[1/3] 启动后端服务 (端口 3333)..."
cd "$SCRIPT_DIR/backend"
npm install
npm run setup
npm run dev &
BACKEND_PID=$!

echo "等待后端就绪 (5s)..."
sleep 5

echo "[2/3] 启动用户端 (端口 4444)..."
cd "$SCRIPT_DIR/frontend"
npm install
npm run dev &
FRONTEND_PID=$!

echo "[3/3] 启动管理后台 (端口 4445)..."
cd "$SCRIPT_DIR/admin"
npm install
npm run dev &
ADMIN_PID=$!

echo ""
echo "========================================"
echo "  启动完成！"
echo "  用户端:   http://localhost:4444"
echo "  管理后台: http://localhost:4445"
echo "  后端 API: http://localhost:3333"
echo "  用户账号: admin123 / 123456"
echo "  管理账号: admin / admin123"
echo "  Ctrl+C 停止所有服务"
echo "========================================"

trap "kill $BACKEND_PID $FRONTEND_PID $ADMIN_PID 2>/dev/null" EXIT
wait
