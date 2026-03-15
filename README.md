# 学校开放资源管理系统

本项目包含三个子工程：

- `server`：服务端（Koa2 + MySQL）
- `admin`：后台管理端（React + Ant Design）
- `miniprogram`：微信小程序端（Taro）

所有文档与界面文案均使用中文。

## 1. 环境要求

- Node.js 18+（建议使用 LTS）
- MySQL 8+（或兼容的 MySQL 版本）
- 微信开发者工具（用于运行小程序）

## 2. 目录结构

```
.
├── admin/        # 后台管理端
├── miniprogram/  # 微信小程序端
└── server/       # 服务端
```

## 3. 数据库初始化（手动执行）

1) 创建数据库（示例名：`libsystem`）

2) 执行建表与种子数据：

- 建表脚本：`server/sql/schema.sql`
- 种子数据：`server/sql/seed.sql`

你可以按自己的方式在 MySQL 中执行以上 SQL 文件。

## 4. 服务端启动（手动执行）

进入 `server` 目录：

1) 安装依赖

2) 准备配置文件

- 复制 `server/.env.example` 为 `server/.env`，并填写数据库连接信息

3) 启动服务

启动后默认端口为 `3001`，健康检查：

- `GET http://localhost:3001/health`

更多说明见 [server/README.md](file:///Users/bytedance/Desktop/bishe/LibSystem/server/README.md)。

## 5. 后台管理端启动（手动执行）

进入 `admin` 目录：

1) 安装依赖
2) 启动开发服务器

默认会通过 Vite 代理将 `/api` 转发到 `http://localhost:3001`（见 `admin/vite.config.ts`）。

### 管理员登录

MVP 提供两个方式：

1) 使用种子数据（如果执行了 `seed.sql`）
2) 通过接口初始化管理员账号（仅用于本地开发）

初始化接口（服务端运行后）：

- `POST /api/admin/init`

初始化完成后再登录：

- `POST /api/admin/login`

## 6. 小程序端启动（手动执行）

进入 `miniprogram` 目录：

1) 安装依赖
2) 执行 Taro 的构建/开发命令（输出到 `dist`）
3) 用微信开发者工具打开 `miniprogram/dist`

### 小程序登录说明（MVP）

小程序端使用“模拟登录”以便快速联调：

- `POST /api/user/mock-login`

成功后会获得 token 并保存到本地存储，后续请求自动携带 `Authorization: Bearer <token>`。

## 7. 手动验收建议流程

建议按以下顺序手动验证（无需自动化测试）：

1) 数据库脚本执行成功，服务端能正常启动
2) 管理端登录成功
3) 管理端创建分类、创建资源并上架
4) 小程序端模拟登录，能看到分类与资源列表
5) 小程序端进入资源详情并创建订单
6) 管理端在订单审核页通过/拒绝订单，并能看到状态变更
7) 小程序端在“我的订单”中查看订单状态，支持取消未使用订单

