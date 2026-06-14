# 后端 — Conference Management System

基于 Express + Prisma + SQLite + TypeScript

## 端口

`3333`

## 初始化

```bash
npm install
npm run setup   # prisma generate + db push + seed
npm run dev
```

## API 一览

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | /api/auth/login | 否 | 登录 |
| POST | /api/auth/register | 否 | 注册 |
| GET | /api/conferences | 否 | 会议列表（分页+搜索） |
| GET | /api/conferences/:id | 否 | 会议详情 |
| POST | /api/conferences/:id/register | 是 | 报名 |
| DELETE | /api/conferences/:id/register | 是 | 取消报名 |
| GET | /api/user/registrations | 是 | 我的报名 |
| GET | /api/volunteers | 否 | 岗位列表 |
| GET | /api/volunteers/:id | 否 | 岗位详情 |
| POST | /api/volunteers/:id/apply | 是 | 申请岗位 |
| GET | /api/user/applications | 是 | 我的申请 |
| GET | /api/user/profile | 是 | 个人信息 |
| PUT | /api/user/profile | 是 | 更新信息 |
| PUT | /api/user/role | 是 | 切换角色 |
| GET | /api/health | 否 | 健康检查 |
