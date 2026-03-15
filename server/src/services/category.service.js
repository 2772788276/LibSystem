const { query } = require('../db');
const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');

async function listAdminCategories({ keyword, status, offset, limit }) {
  const params = [];
  let where = 'WHERE is_deleted = 0';
  if (keyword) {
    where += ' AND name LIKE ?';
    params.push(`%${keyword}%`);
  }
  if (status !== undefined && status !== null && status !== '') {
    where += ' AND status = ?';
    params.push(Number(status));
  }

  const totalRows = await query(`SELECT COUNT(1) AS c FROM categories ${where}`, params);
  const total = Number(totalRows[0]?.c || 0);

  const rows = await query(
    `SELECT id, name, sort, status, created_at, updated_at FROM categories ${where} ORDER BY sort DESC, id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params
  );

  return { total, items: rows };
}

async function listUserCategories() {
  const rows = await query(
    'SELECT id, name, sort FROM categories WHERE is_deleted = 0 AND status = 1 ORDER BY sort DESC, id DESC'
  );
  return rows;
}

async function createCategory({ name, sort = 0, status = 1 }) {
  if (!name) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入分类名称', httpStatus: 400 });
  const result = await query('INSERT INTO categories (name, sort, status) VALUES (?, ?, ?)', [
    name,
    Number(sort) || 0,
    Number(status) ? 1 : 0
  ]);
  return { id: result.insertId };
}

async function updateCategory(id, { name, sort, status }) {
  if (!id) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '分类 ID 无效', httpStatus: 400 });
  const existing = await query('SELECT id FROM categories WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (!existing[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '分类不存在', httpStatus: 404 });

  const fields = [];
  const params = [];
  if (name !== undefined) {
    if (!name) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '分类名称不能为空', httpStatus: 400 });
    fields.push('name = ?');
    params.push(name);
  }
  if (sort !== undefined) {
    fields.push('sort = ?');
    params.push(Number(sort) || 0);
  }
  if (status !== undefined) {
    fields.push('status = ?');
    params.push(Number(status) ? 1 : 0);
  }
  if (fields.length === 0) return;

  await query(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, [...params, id]);
}

async function deleteCategory(id) {
  if (!id) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '分类 ID 无效', httpStatus: 400 });
  const existing = await query('SELECT id FROM categories WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (!existing[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '分类不存在', httpStatus: 404 });
  await query('UPDATE categories SET is_deleted = 1, status = 0 WHERE id = ?', [id]);
}

module.exports = { listAdminCategories, listUserCategories, createCategory, updateCategory, deleteCategory };
