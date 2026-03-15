const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');

function errorHandlerMiddleware() {
  return async (ctx, next) => {
    try {
      await next();
      if (ctx.status === 404 && !ctx.body) {
        ctx.status = 404;
        ctx.body = { code: ErrorCodes.NOT_FOUND, message: '接口不存在', data: null };
      }
    } catch (err) {
      if (err instanceof AppError) {
        ctx.status = err.httpStatus;
        ctx.body = { code: err.code, message: err.message, data: err.details ?? null };
        return;
      }

      const requestId = ctx.state.requestId || '-';
      console.error(`[${requestId}]`, err);
      ctx.status = 500;
      ctx.body = { code: ErrorCodes.INTERNAL_ERROR, message: '服务端异常', data: null };
    }
  };
}

module.exports = { errorHandlerMiddleware };
