const Router = require('@koa/router');

const { requireAuth, requireRole } = require('../../middlewares/auth');
const { Roles } = require('../../domain/constants');
const { getPagination, toInt } = require('../../utils/http');
const { listUserCategories } = require('../../services/category.service');
const { listUserResources, getUserResourceDetail } = require('../../services/resource.service');
const { createOrder, listUserOrders, cancelUserOrder } = require('../../services/order.service');

function buildPublicRouter() {
  const router = new Router();

  router.get('/categories', async (ctx) => {
    const items = await listUserCategories();
    ctx.ok(items);
  });

  router.get('/resources', async (ctx) => {
    const { page, pageSize, offset } = getPagination(ctx.query);
    const { keyword, categoryId, category_id } = ctx.query;
    const result = await listUserResources({ keyword, categoryId: categoryId || category_id, offset, limit: pageSize });
    ctx.ok({ page, pageSize, ...result });
  });

  router.get('/resources/:id', async (ctx) => {
    const id = toInt(ctx.params.id, 0);
    const detail = await getUserResourceDetail(id);
    ctx.ok(detail);
  });

  router.post('/orders', requireAuth(), requireRole(Roles.User), async (ctx) => {
    const userId = Number(ctx.state.auth.sub);
    const body = ctx.request.body || {};
    const result = await createOrder({
      userId,
      resourceId: toInt(body.resourceId || body.resource_id, 0),
      quantity: body.quantity,
      startTime: body.startTime || body.start_time,
      endTime: body.endTime || body.end_time,
      remark: body.remark || body.purpose
    });
    ctx.ok(result, '下单成功');
  });

  router.get('/orders', requireAuth(), requireRole(Roles.User), async (ctx) => {
    const userId = Number(ctx.state.auth.sub);
    const { page, pageSize, offset } = getPagination(ctx.query);
    const { status } = ctx.query;
    const result = await listUserOrders({ userId, status, offset, limit: pageSize });
    ctx.ok({ page, pageSize, ...result });
  });

  router.post('/orders/:id/cancel', requireAuth(), requireRole(Roles.User), async (ctx) => {
    const userId = Number(ctx.state.auth.sub);
    const id = toInt(ctx.params.id, 0);
    const { reason } = ctx.request.body || {};
    await cancelUserOrder({ userId, orderId: id, reason });
    ctx.ok(null, '取消成功');
  });

  return router;
}

module.exports = { buildPublicRouter };

