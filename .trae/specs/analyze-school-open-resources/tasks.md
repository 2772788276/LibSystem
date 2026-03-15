# Tasks

- [x] Task 1: 审阅并冻结功能需求基线
  - [x] SubTask 1.1: 对照 Spec 补齐学校特有流程（如借用规则、审批层级）
  - [x] SubTask 1.2: 明确资源类型范围与字段（场地/设备/资料）
  - [x] SubTask 1.3: 明确是否需要签到/签退与通知方式

- [x] Task 2: 明确数据库选型与数据范围
  - [x] SubTask 2.1: 确认关系型/非关系型数据库选型与原因
  - [x] SubTask 2.2: 列出核心实体与关系（用户、资源、分类、订单、违规）
  - [x] SubTask 2.3: 定义关键约束（时间冲突、库存占用、取消规则）

- [x] Task 3: 输出系统架构与 API 规范（下一阶段）
  - [x] SubTask 3.1: 定义前后端分离的通信机制与鉴权方案
  - [x] SubTask 3.2: 设计 API 命名、分页、错误码与幂等策略
  - [x] SubTask 3.3: 形成端到端接口清单（小程序/后台分别列出）

- [x] Task 4: 制定开发规范与目录约定（下一阶段）
  - [x] SubTask 4.1: 统一命名规范、提交规范与分支策略
  - [x] SubTask 4.2: 统一中文文案与国际化策略（仅中文）
  - [x] SubTask 4.3: 定义测试策略与验收口径

- [x] Task 5: 初始化三端项目骨架
  - [x] SubTask 5.1: 初始化服务端项目（Koa2）与中文配置
  - [x] SubTask 5.2: 初始化后台管理端（React）与基础路由
  - [x] SubTask 5.3: 初始化小程序端（Taro）与页面骨架
  - [x] SubTask 5.4: 编写根目录中文 README 与本地启动说明

- [x] Task 6: 服务端实现 MVP 能力
  - [x] SubTask 6.1: 选择数据库并提供建表脚本与示例配置
  - [x] SubTask 6.2: 实现统一响应与错误处理
  - [x] SubTask 6.3: 实现鉴权（管理员登录、用户端登录）与权限校验
  - [x] SubTask 6.4: 实现分类与资源 API（管理端 CRUD、用户端查询）
  - [x] SubTask 6.5: 实现订单 API（下单、列表、审核通过/拒绝、取消）

- [x] Task 7: 后台管理端 MVP
  - [x] SubTask 7.1: 实现管理员登录页与 Token 存储
  - [x] SubTask 7.2: 实现分类管理页（列表、创建、编辑、停用）
  - [x] SubTask 7.3: 实现资源管理页（列表、创建、编辑、上下架）
  - [x] SubTask 7.4: 实现订单审核页（通过/拒绝与理由）

- [x] Task 8: 小程序端 MVP
  - [x] SubTask 8.1: 实现登录/绑定（MVP 可先简化为模拟登录）
  - [x] SubTask 8.2: 实现资源列表与详情页
  - [x] SubTask 8.3: 实现下单页与我的订单页

- [x] Task 9: 验收与文档
  - [x] SubTask 9.1: 补充接口清单与示例请求（中文）
  - [x] SubTask 9.2: 提供手动验证步骤（不依赖自动化测试）

# Task Dependencies
- Task 6 depends on Task 5
- Task 7 depends on Task 6
- Task 8 depends on Task 6
- Task 9 depends on Task 6
