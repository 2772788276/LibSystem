const Router = require('@koa/router');

const { requireAuth, requireRole } = require('../../middlewares/auth');
const { Roles } = require('../../domain/constants');
const { signToken } = require('../../utils/jwt');
const { AppError } = require('../../errors/AppError');
const { ErrorCodes } = require('../../errors/codes');
const { findOrCreateMockUser, findUserById } = require('../../services/user.service');

function buildUserRouter() {
  const router = new Router({ prefix: '/user' });

  router.post('/mock-login', async (ctx) => {
    const { userNo, name } = ctx.request.body || {};
    if (!name) {
      throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入姓名（MVP 模拟登录）', httpStatus: 400 });
    }
    const user = await findOrCreateMockUser({ userNo, name });
    const token = signToken({ sub: String(user.id), role: Roles.User, userNo: user.user_no || null, name: user.name });
    ctx.ok({ token, user }, '登录成功');
  });

  router.get('/me', requireAuth(), requireRole(Roles.User), async (ctx) => {
    const userId = Number(ctx.state.auth.sub);
    const user = await findUserById(userId);
    if (!user) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '用户不存在', httpStatus: 404 });
    ctx.ok(user);
  });

  return router;
}

module.exports = { buildUserRouter };

