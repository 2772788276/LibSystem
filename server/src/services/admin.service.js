const { query } = require('../db');
const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');
const { config } = require('../config');
const { hashPassword, verifyPassword } = require('../utils/password');

async function countAdmins() {
  const rows = await query('SELECT COUNT(1) AS c FROM admin_users');
  return Number(rows[0]?.c || 0);
}

async function initAdmin({ secret, username, password }) {
  console.log('--- [DEBUG] initAdmin 被调用 ---');
  console.log('  传入 secret:', secret);
  console.log('  配置 ADMIN_INIT_SECRET:', config.adminInitSecret);
  console.log('  secret === config.adminInitSecret:', secret === config.adminInitSecret);

  if (!config.adminInitSecret) {
    console.error('  [ERROR] 未配置 ADMIN_INIT_SECRET');
    throw new AppError({ code: ErrorCodes.FORBIDDEN, message: '未配置管理员初始化密钥', httpStatus: 403 });
  }

  if (secret !== config.adminInitSecret) {
    console.error('  [ERROR] 密钥不匹配');
    throw new AppError({ code: ErrorCodes.FORBIDDEN, message: '管理员初始化密钥错误', httpStatus: 403 });
  }

  if (!username || !password) {
    throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入账号与密码', httpStatus: 400 });
  }

  const adminCount = await countAdmins();
  if (adminCount > 0) {
    throw new AppError({ code: ErrorCodes.CONFLICT, message: '管理员已存在，无需重复初始化', httpStatus: 409 });
  }

  const passwordInfo = hashPassword(password);
  try {
    await query(
      'INSERT INTO admin_users (username, password_salt, password_hash, password_iterations, status) VALUES (?, ?, ?, ?, 1)',
      [username, passwordInfo.salt, passwordInfo.hash, passwordInfo.iterations]
    );
  } catch (e) {
    throw new AppError({ code: ErrorCodes.DB_ERROR, message: '初始化管理员失败', httpStatus: 500 });
  }

  return { username };
}

async function getAdminByUsername(username) {
  const rows = await query(
    'SELECT id, username, password_salt, password_hash, password_iterations, status FROM admin_users WHERE username = ? LIMIT 1',
    [username]
  );
  return rows[0] || null;
}

async function verifyAdminPassword(admin, password) {
  return verifyPassword(password, {
    salt: admin.password_salt,
    iterations: admin.password_iterations,
    digest: 'sha256',
    hash: admin.password_hash
  });
}

module.exports = { initAdmin, getAdminByUsername, verifyAdminPassword };
