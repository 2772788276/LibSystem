const { query } = require('../db');
const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');

async function findUserByNo(userNo) {
  if (!userNo) return null;
  const rows = await query('SELECT id, user_no, name FROM users WHERE user_no = ? LIMIT 1', [userNo]);
  return rows[0] || null;
}

async function findUserById(id) {
  const rows = await query('SELECT id, user_no, name FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function createUser({ userNo, name }) {
  if (!name) {
    throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入用户姓名', httpStatus: 400 });
  }
  const result = await query('INSERT INTO users (user_no, name) VALUES (?, ?)', [userNo || null, name]);
  const id = result.insertId;
  return { id, user_no: userNo || null, name };
}

async function findOrCreateMockUser({ userNo, name }) {
  const existing = await findUserByNo(userNo);
  if (existing) return existing;
  return createUser({ userNo, name });
}

module.exports = { findOrCreateMockUser, findUserById };
