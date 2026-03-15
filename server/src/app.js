const Koa = require('koa');
const bodyParser = require('koa-bodyparser');

const { errorHandlerMiddleware } = require('./middlewares/error-handler');
const { responseMiddleware } = require('./middlewares/response');
const { requestIdMiddleware } = require('./middlewares/request-id');
const { buildRouter } = require('./routes');

function createApp() {
  const app = new Koa();

  app.use(requestIdMiddleware());
  app.use(errorHandlerMiddleware());
  app.use(responseMiddleware());
  app.use(
    bodyParser({
      enableTypes: ['json'],
      jsonLimit: '2mb'
    })
  );

  const router = buildRouter();
  app.use(router.routes());
  app.use(router.allowedMethods());

  return app;
}

module.exports = { createApp };
