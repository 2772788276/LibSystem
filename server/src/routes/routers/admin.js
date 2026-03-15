const Router = require('@koa/router');

const { requireAuth, requireRole } = require('../../middlewares/auth');
const { Roles } = require('../../domain/constants');
const { signToken } = require('../../utils/jwt');
const { getPagination, toInt } = require('../../utils/http');
const { AppError } = require('../../errors/AppError');
const { ErrorCodes } = require('../../errors/codes');
const { initAdmin, getAdminByUsername, verifyAdminPassword } = require('../../services/admin.service');
const {
  listAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../../services/category.service');
const {
  listAdminResources,
  createResource,
  updateResource,
  deleteResource,
  publishResource
} = require('../../services/resource.service');
const { listAdminOrders, auditOrder, cancelAdminOrder } = require('../../services/order.service');

function buildAdminRouter() {
  const router = new Router({ prefix: '/admin' });

  router.post('/init', async (ctx) => {
    const { secret, username, password } = ctx.request.body || {};
    const result = await initAdmin({ secret, username, password });
    ctx.ok(result, '初始化成功');
  });

  router.post('/login', async (ctx) => {
    const { username, password } = ctx.request.body || {};
    if (!username || !password) {
      throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入账号与密码', httpStatus: 400 });
    }

    const admin = await getAdminByUsername(username);
    if (!admin || !admin.status) {
      throw new AppError({ code: ErrorCodes.UNAUTHORIZED, message: '账号或密码错误', httpStatus: 401 });
    }
    const ok = await verifyAdminPassword(admin, password);
    if (!ok) throw new AppError({ code: ErrorCodes.UNAUTHORIZED, message: '账号或密码错误', httpStatus: 401 });

    const token = signToken({ sub: String(admin.id), role: Roles.Admin, username: admin.username });
    ctx.ok({ token, admin: { id: admin.id, username: admin.username } }, '登录成功');
  });

  router.use(requireAuth(), requireRole(Roles.Admin));

  router.get('/categories', async (ctx) => {
    const { page, pageSize, offset } = getPagination(ctx.query);
    const { keyword, status } = ctx.query;
    const result = await listAdminCategories({ keyword, status, offset, limit: pageSize });
    ctx.ok({ page, pageSize, ...result });
  });

  router.post('/categories', async (ctx) => {
    const { name, sort, status } = ctx.request.body || {};
    const result = await createCategory({ name, sort, status });
    ctx.ok(result, '创建成功');
  });

  router.put('/categories/:id', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    await updateCategory(id, ctx.request.body || {});
    ctx.ok(null, '更新成功');
  });

  router.delete('/categories/:id', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    await deleteCategory(id);
    ctx.ok(null, '删除成功');
  });

  router.get('/resources', async (ctx) => {
    const { page, pageSize, offset } = getPagination(ctx.query);
    const { keyword, categoryId, status } = ctx.query;
    const result = await listAdminResources({ keyword, categoryId, status, offset, limit: pageSize });
    ctx.ok({ page, pageSize, ...result });
  });

  router.post('/resources', async (ctx) => {
    const body = ctx.request.body || {};
    const result = await createResource({
      categoryId: body.categoryId,
      name: body.name,
      type: body.type,
      description: body.description,
      stock: body.stock,
      needAudit: body.needAudit,
      status: body.status
    });
    ctx.ok(result, '创建成功');
  });

  router.put('/resources/:id', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    await updateResource(id, ctx.request.body || {});
    ctx.ok(null, '更新成功');
  });

  router.delete('/resources/:id', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    await deleteResource(id);
    ctx.ok(null, '删除成功');
  });

  router.post('/resources/:id/publish', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    await publishResource(id, true);
    ctx.ok(null, '上架成功');
  });

  router.post('/resources/:id/unpublish', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    await publishResource(id, false);
    ctx.ok(null, '下架成功');
  });

  router.get('/orders', async (ctx) => {
    const { page, pageSize, offset } = getPagination(ctx.query);
    const { status, resourceId, userId } = ctx.query;
    const result = await listAdminOrders({ status, resourceId, userId, offset, limit: pageSize });
    ctx.ok({ page, pageSize, ...result });
  });

  router.post('/orders/:id/approve', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    const { reason } = ctx.request.body || {};
    const adminId = Number(ctx.state.auth.sub);
    await auditOrder({ adminId, orderId: id, action: 'approve', reason });
    ctx.ok(null, '审核通过');
  });

  router.post('/orders/:id/reject', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    const { reason } = ctx.request.body || {};
    const adminId = Number(ctx.state.auth.sub);
    await auditOrder({ adminId, orderId: id, action: 'reject', reason });
    ctx.ok(null, '审核已拒绝');
  });

  router.post('/orders/:id/cancel', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    const { reason } = ctx.request.body || {};
    const adminId = Number(ctx.state.auth.sub);
    await cancelAdminOrder({ adminId, orderId: id, reason });
    ctx.ok(null, '取消成功');
  });

  return router;
}

module.exports = { buildAdminRouter };

