const Router = require('@koa/router');

const { buildAdminRouter } = require('./routers/admin');
const { buildUserRouter } = require('./routers/user');
const { buildPublicRouter } = require('./routers/public');

function buildRouter() {
  const router = new Router({ prefix: '/api' });

  router.get('/health', (ctx) => {
    ctx.ok({ status: 'ok' });
  });

  router.use(buildAdminRouter().routes());
  router.use(buildUserRouter().routes());
  router.use(buildPublicRouter().routes());

  return router;
}

module.exports = { buildRouter };

