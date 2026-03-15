const { ErrorCodes } = require('../errors/codes');

function responseMiddleware() {
  return async (ctx, next) => {
    ctx.ok = (data = null, message = '成功') => {
      ctx.type = 'application/json; charset=utf-8';
      ctx.body = { code: ErrorCodes.OK, message, data };
    };

    ctx.fail = (code, message, data = null) => {
      ctx.type = 'application/json; charset=utf-8';
      ctx.body = { code, message, data };
    };

    await next();
  };
}

module.exports = { responseMiddleware };
