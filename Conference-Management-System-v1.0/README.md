# 会议管理系统 v1.0

## 项目结构

```
Conference-Management-System-v1.0/
├── frontend/   用户端 Vue 3 + Element Plus (端口 4444)
├── admin/      管理后台 Vue 3 + Element Plus (端口 4445)
├── backend/    Express + Prisma + SQLite (端口 3333)
├── start.bat   Windows 一键启动
└── start.sh    Mac/Linux 一键启动
```

## 快速启动

### Windows
双击 `start.bat`

### Mac/Linux
```bash
chmod +x start.sh
./start.sh
```

### 手动启动

```bash
# 后端
cd backend
npm install
npm run setup    # 生成 Prisma 客户端 + 推送数据库 + 填充种子数据
npm run dev

# 用户端（新终端）
cd frontend
npm install
npm run dev

# 管理后台（新终端）
cd admin
npm install
npm run dev
```

## 默认账号

| 端 | 用户名 | 密码 | 说明 |
|------|--------|------|------|
| 用户端 | admin123 | 123456 | 普通用户 |
| 管理后台 | admin | admin123 | 管理员 |

## 访问地址

- 用户端：http://localhost:4444
- 管理后台：http://localhost:4445
- 后端 API：http://localhost:3333/api
- 健康检查：http://localhost:3333/api/health

## 主要功能

### 用户端（frontend）
- 用户登录 / 注册（JWT 鉴权）
- 会议列表、详情、报名 / 取消报名
- 我的报名记录 + **签到二维码**（扫码现场签到）
- 志愿者岗位列表、详情、申请
- 我的志愿申请
- 个人中心、身份切换
- 中英文 + 暗色模式
- **悬浮球 AI 助手（Demo）**：支持快捷问答、Mock AI 回复、文件上传查重演示

### 管理后台（admin）
- 仪表盘：会议数、报名数、申请数、今日签到统计
- 会议管理：增删改查、查看报名列表
- 志愿者岗位管理：增删改查、申请审批
- 用户管理：角色切换、重置密码
- 签到管理：手动输入票号签到
- **悬浮球 AI 助手（Demo）**：支持后台操作指引、Mock AI 回复、文件上传查重演示

## 签到流程

1. 用户报名会议后，系统生成唯一票号与签到 URL
2. 用户在「我的报名」中查看签到二维码
3. 现场工作人员通过管理后台「签到管理」输入票号完成签到
   （或在会议报名列表中点击「签到」按钮）

## 技术栈

- **前端 / 后台**：Vue 3 + TypeScript + Vite + Element Plus + Pinia + Vue Router + Axios
- **后端**：Node.js + Express + TypeScript + Prisma + SQLite + JWT + Zod
- **二维码**：qrcode

## 更新日志

- [2026-06-10 更新日志](./CHANGELOG.md)
