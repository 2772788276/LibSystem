# 服务端（Node.js + Koa2）

本子工程提供「学校开放资源管理系统」服务端 MVP：统一响应、统一错误处理、JWT 鉴权（管理员登录 / 用户端模拟登录）、分类 / 资源 / 订单 API，以及 MySQL 建表脚本与配置示例。

## 目录结构

- `src/`：服务端代码
- `sql/`：MySQL 建表脚本与示例数据
- `.env.example`：本地环境变量示例

## 本地配置（示例）

1. 复制环境变量示例文件为 `.env`，并按实际修改：

```ini
# 参考 .env.example
PORT=3001

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的密码
DB_NAME=libsystem
DB_CONNECTION_LIMIT=10

JWT_SECRET=请替换为随机强密码
JWT_EXPIRES_IN=7d

# 仅用于初始化管理员账号（只需用一次，建议初始化后立即更换）
ADMIN_INIT_SECRET=请替换为随机强密码
```

2. 在 MySQL 创建数据库并执行建表脚本：

- 建表脚本：`sql/schema.sql`
- 示例数据：`sql/seed.sql`（可选）

## 统一响应结构

所有接口均返回如下结构：

```json
{
  "code": 0,
  "message": "成功",
  "data": {}
}
```

- `code=0` 表示成功
- 失败时 `code!=0`，`message` 为中文错误提示，`data` 可能为 `null`

## 鉴权与权限

- 管理端使用 `Authorization: Bearer <token>`
- 用户端同样使用 `Authorization: Bearer <token>`
- Token 内包含 `role` 字段：`admin` 或 `user`

### 初始化管理员（仅首次）

`POST /api/admin/init`

请求体：

```json
{
  "secret": "与 ADMIN_INIT_SECRET 一致",
  "username": "admin",
  "password": "Admin123!"
}
```

说明：
- 仅当系统内不存在管理员账号时允许初始化
- 初始化后可使用管理员登录接口获取 token

### 管理员登录

`POST /api/admin/login`

```json
{
  "username": "admin",
  "password": "Admin123!"
}
```

### 用户端模拟登录（MVP）

`POST /api/user/mock-login`

```json
{
  "userNo": "20260001",
  "name": "张三"
}
```

说明：
- 若用户不存在则自动创建（仅用于 MVP 开发与联调）

## API（MVP）

### 分类

- 管理端
  - `GET /api/admin/categories`
  - `POST /api/admin/categories`
  - `PUT /api/admin/categories/:id`
  - `DELETE /api/admin/categories/:id`
- 用户端
  - `GET /api/categories`（仅返回启用的分类）

### 资源

- 管理端
  - `GET /api/admin/resources`
  - `POST /api/admin/resources`
  - `PUT /api/admin/resources/:id`
  - `DELETE /api/admin/resources/:id`
  - `POST /api/admin/resources/:id/publish`
  - `POST /api/admin/resources/:id/unpublish`
- 用户端
  - `GET /api/resources`
  - `GET /api/resources/:id`

### 订单

- 用户端
  - `POST /api/orders`（下单）
  - `GET /api/orders`（列表）
  - `POST /api/orders/:id/cancel`（取消）
- 管理端
  - `GET /api/admin/orders`（列表）
  - `POST /api/admin/orders/:id/approve`（审核通过）
  - `POST /api/admin/orders/:id/reject`（审核拒绝，需理由）
  - `POST /api/admin/orders/:id/cancel`（管理员取消）

## 订单状态（MVP）

- `待审批`
- `已通过`
- `已拒绝`
- `已取消`

## 资源类型（MVP）

- `场地`
- `设备`
- `资料`

