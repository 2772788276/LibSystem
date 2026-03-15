const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');
const { verifyToken } = require('../utils/jwt');

function getBearerToken(ctx) {
  const header = ctx.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : '';
}

function requireAuth() {
  return async (ctx, next) => {
    const token = getBearerToken(ctx);
    if (!token) {
      throw new AppError({ code: ErrorCodes.UNAUTHORIZED, message: '未登录或登录已过期', httpStatus: 401 });
    }

    try {
      const payload = verifyToken(token);
      ctx.state.auth = payload;
    } catch (_) {
      throw new AppError({ code: ErrorCodes.UNAUTHORIZED, message: '未登录或登录已过期', httpStatus: 401 });
    }

    await next();
  };
}

function requireRole(role) {
  return async (ctx, next) => {
    const auth = ctx.state.auth;
    if (!auth || auth.role !== role) {
      throw new AppError({ code: ErrorCodes.FORBIDDEN, message: '无权限访问', httpStatus: 403 });
    }
    await next();
  };
}

module.exports = { requireAuth, requireRole };
