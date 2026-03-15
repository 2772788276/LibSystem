const crypto = require('crypto');

function requestIdMiddleware() {
  return async (ctx, next) => {
    const requestId = ctx.get('x-request-id') || crypto.randomUUID();
    ctx.state.requestId = requestId;
    ctx.set('x-request-id', requestId);
    await next();
  };
}

module.exports = { requestIdMiddleware };
