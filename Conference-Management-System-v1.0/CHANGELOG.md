# 更新日志 · 2026-06-10

## 会议管理系统 v1.0 — 首次完整交付

---

### 🆕 新增

#### 项目整体架构
- 从零构建前后端一体化会议管理系统，采用 Monorepo 结构：
  - `frontend/`：用户端（Vue 3 · 端口 4444）
  - `admin/`：管理后台（Vue 3 · 端口 4445）
  - `backend/`：REST API 服务（Express · 端口 3333）
- 新增 `start.bat` / `start.sh` 一键启动三端服务（含依赖安装与数据库初始化）

---

#### 后端（backend/）— Express + Prisma + SQLite + JWT

**认证**
- `POST /api/auth/login` — 用户名密码登录，返回 JWT（含 role 字段）
- `POST /api/auth/register` — 注册新账号

**会议**
- `GET /api/conferences` — 分页 + 关键词搜索
- `GET /api/conferences/:id` — 会议详情（含报名人数）
- `POST /api/conferences/:id/register` — 报名，自动生成唯一票号 `TICKET_{timestamp}_{random}` 与签到 URL，事务更新 `currentCount`
- `DELETE /api/conferences/:id/register` — 取消报名，同步递减 `currentCount`

**志愿者**
- `GET /api/volunteers` / `GET /api/volunteers/:id` — 岗位列表与详情
- `POST /api/volunteers/:id/apply` — 申请岗位（唯一约束防重复）

**用户**
- `GET/PUT /api/user/profile` — 查看/更新个人信息
- `PUT /api/user/role` — 切换角色（attendee / volunteer）
- `GET /api/user/registrations` — 我的报名记录
- `GET /api/user/tickets` — 我的票据（含签到状态）
- `GET /api/user/applications` — 我的志愿申请

**签到**
- `POST /api/checkin/verify` — 票号验证签到，首次签到写入时间戳，重复签到返回已签到信息

**管理接口（需 admin 角色）**
- `GET /api/admin/dashboard` — 仪表盘统计（总会议数、总报名数、志愿申请数、今日签到数 + 最近 5 条报名）
- `POST/PUT/DELETE /api/admin/conferences` — 会议 CRUD
- `GET /api/admin/conferences/:id/registrations` — 指定会议的全部报名记录
- `POST/PUT/DELETE /api/admin/volunteers` — 志愿岗位 CRUD
- `GET /api/admin/volunteers/:id/applications` — 岗位申请列表
- `POST /api/admin/applications/:id/approve|reject` — 申请审批
- `GET /api/admin/users` — 用户列表
- `PUT /api/admin/users/:id/role` — 修改用户角色
- `POST /api/admin/users/:id/reset-password` — 重置密码为 `123456`
- `POST /api/admin/checkin/manual` — 手动签到

**数据模型新增字段**
- `Conference.currentCount` — 实时报名人数
- `Registration.checkinUrl` — 扫码签到 URL
- `Registration.checkedIn` / `checkedInAt` — 签到状态与时间

**种子数据**
- 3 条测试会议（含议程 JSON、嘉宾 JSON）
- 2 个志愿者岗位
- 普通账号：`admin123 / 123456`
- 管理员账号：`admin / admin123`（role = admin）

**鉴权中间件**
- `authGuard`：验证 JWT，将 `userId / username / role` 注入请求上下文
- `adminGuard`：在 authGuard 基础上校验 `role === 'admin'`，用于全部管理接口

---

#### 用户端（frontend/）— Vue 3 + TypeScript + Vite + Element Plus

**页面**
- `/login` — 登录（接真实 API，含重定向逻辑）
- `/register` — 注册（完整表单，含确认密码校验）
- `/meetings` — 会议列表（后端分页 + 防抖搜索）
- `/meetings/:id` — 会议详情（动态加载议程/嘉宾 JSON，报名/取消报名）
- `/my-registrations` — 我的报名（含 **签到二维码** 弹窗）
- `/volunteer` — 志愿者招募大厅（后端数据）
- `/volunteer/:id` — 岗位详情（动态加载，申请按钮）
- `/my-applications` — 我的志愿申请（含审核状态）
- `/profile` — 个人中心（菜单直接跳转我的报名/申请）

**API 层**（`src/api/`）
- `request.ts` — Axios 封装，自动附加 JWT，统一拦截后端 `{ code, message, data }` 格式，401 时自动清除登录态
- `auth.ts` / `conference.ts` / `volunteer.ts` / `user.ts` — 与后端接口完全对应

**Auth Store**
- 替换 mock 登录为真实 API 调用
- 新增 `register()` 方法
- `switchRole()` 同步调用 `PUT /user/role`
- 登录后 normalize 后端用户对象为前端展示模型（兼容 nickname / memberNo 等展示字段）

**其他**
- 添加 `qrcode` 依赖，报名成功后可展示 Canvas 签到二维码

---

#### 管理后台（admin/）— Vue 3 + TypeScript + Vite + Element Plus

全新独立项目，端口 4445，仅 `role === 'admin'` 可登录。

**页面**
- `/login` — 管理员登录（role 校验）
- `/dashboard` — 数据统计仪表盘（4 卡片 + 最近报名表格）
- `/conferences` — 会议列表（搜索 + 分页 + 编辑/删除）
- `/conferences/new` | `/conferences/:id/edit` — 创建/编辑会议（含时间选择器、JSON 字段输入）
- `/conferences/:id/registrations` — 报名明细（签到状态 + 手动签到按钮）
- `/volunteers` — 岗位列表
- `/volunteers/new` | `/volunteers/:id/edit` — 创建/编辑岗位
- `/volunteers/:id/applications` — 申请审批（通过/拒绝）
- `/users` — 用户管理（角色下拉修改 + 密码重置）
- `/checkin` — 签到管理（手动输入票号，显示签到结果与历史记录）

**布局**
- 可折叠左侧导航（dark sidebar）
- 顶栏含侧边栏折叠按钮与用户下拉退出

---

#### AI 助手悬浮球（用户端 + 管理后台）

- 右下角固定 56px 圆形悬浮球（点击展开 / 收起）
- 聊天窗口：380×500px，圆角 16px，弹出/收起动画
- **快捷问题**：根据 `role="user"` / `role="admin"` 显示对应预设问题（各 5 条）
- **Mock AI 对话**：关键词匹配回复，无需真实后端
- **文件查重 Demo**：📎 上传按钮 → 模拟 1-2 秒检测 → 随机 60~90% 相似度结果（不上传服务器）
- 暗色模式 / 浅色模式自动适配
- 手机端响应式（宽度 100vw，高度 70vh）

---

### 🔧 修改

- `backend/.env` — CORS_ORIGIN 扩展支持 `4444,4445` 双端
- `frontend/src/components/layout/AppLayout.vue` — 底部导航路径 `/meeting` → `/meetings`；集成 AI 助手
- `admin/src/layouts/AdminLayout.vue` — 集成 AI 助手（role=admin）
- 根目录 `README.md` — 完整更新，含三端访问地址、账号、功能说明、签到流程

---

### 📦 技术依赖

| 端 | 新增依赖 |
|---|---|
| backend | `express` `@prisma/client` `prisma` `jsonwebtoken` `bcryptjs` `zod` `cors` `dotenv` `ts-node-dev` |
| frontend | `axios` `qrcode` |
| admin | `axios` `qrcode` `element-plus` `pinia` `vue-router` |

---

### ✅ 已验证

- 三端服务均可正常启动（`npm run dev`）
- 后端数据库初始化成功，种子数据写入正确
- `GET /api/health` 返回 `{ code: 0, data: { status: "up" } }`
