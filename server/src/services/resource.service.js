const { query } = require('../db');
const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');
const { ResourceTypes } = require('../domain/constants');

function assertResourceType(type) {
  const allowed = new Set([ResourceTypes.Venue, ResourceTypes.Equipment, ResourceTypes.Material]);
  if (!allowed.has(type)) {
    throw new AppError({
      code: ErrorCodes.BAD_REQUEST,
      message: '资源类型不合法（可选：场地/设备/资料）',
      httpStatus: 400
    });
  }
}

async function ensureCategoryExists(categoryId) {
  const rows = await query('SELECT id FROM categories WHERE id = ? AND is_deleted = 0 LIMIT 1', [categoryId]);
  if (!rows[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '分类不存在', httpStatus: 404 });
}

async function listAdminResources({ keyword, categoryId, status, offset, limit }) {
  const params = [];
  let where = 'WHERE r.is_deleted = 0';
  if (keyword) {
    where += ' AND r.name LIKE ?';
    params.push(`%${keyword}%`);
  }
  if (categoryId) {
    where += ' AND r.category_id = ?';
    params.push(Number(categoryId));
  }
  if (status !== undefined && status !== null && status !== '') {
    where += ' AND r.status = ?';
    params.push(Number(status));
  }

  const totalRows = await query(`SELECT COUNT(1) AS c FROM resources r ${where}`, params);
  const total = Number(totalRows[0]?.c || 0);

  const rows = await query(
    `SELECT r.id, r.category_id, c.name AS category_name, r.name, r.type, r.description, r.stock, r.need_audit, r.status, r.created_at, r.updated_at
     FROM resources r
     JOIN categories c ON c.id = r.category_id
     ${where}
     ORDER BY r.id DESC
     LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params
  );

  return { total, items: rows };
}

async function listUserResources({ keyword, categoryId, offset, limit }) {
  const params = [];
  let where = 'WHERE r.is_deleted = 0 AND r.status = 1 AND c.is_deleted = 0 AND c.status = 1';
  if (keyword) {
    where += ' AND r.name LIKE ?';
    params.push(`%${keyword}%`);
  }
  if (categoryId) {
    where += ' AND r.category_id = ?';
    params.push(Number(categoryId));
  }

  const totalRows = await query(
    `SELECT COUNT(1) AS c FROM resources r JOIN categories c ON c.id = r.category_id ${where}`,
    params
  );
  const total = Number(totalRows[0]?.c || 0);

  const rows = await query(
    `SELECT r.id, r.category_id, c.name AS category_name, r.name, r.type, r.description, r.stock, r.need_audit
     FROM resources r
     JOIN categories c ON c.id = r.category_id
     ${where}
     ORDER BY r.id DESC
     LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params
  );

  return { total, items: rows };
}

async function getUserResourceDetail(id) {
  const rows = await query(
    `SELECT r.id, r.category_id, c.name AS category_name, r.name, r.type, r.description, r.stock, r.need_audit
     FROM resources r
     JOIN categories c ON c.id = r.category_id
     WHERE r.id = ? AND r.is_deleted = 0 AND r.status = 1 AND c.is_deleted = 0 AND c.status = 1
     LIMIT 1`,
    [id]
  );
  if (!rows[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '资源不存在或已下架', httpStatus: 404 });
  return rows[0];
}

async function createResource({ categoryId, name, type, description, stock = 0, needAudit = 1, status = 1 }) {
  if (!categoryId) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请选择分类', httpStatus: 400 });
  if (!name) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入资源名称', httpStatus: 400 });
  if (!type) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请选择资源类型', httpStatus: 400 });
  assertResourceType(type);
  await ensureCategoryExists(Number(categoryId));

  const result = await query(
    'INSERT INTO resources (category_id, name, type, description, stock, need_audit, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      Number(categoryId),
      name,
      type,
      description || null,
      Number(stock) || 0,
      Number(needAudit) ? 1 : 0,
      Number(status) ? 1 : 0
    ]
  );
  return { id: result.insertId };
}

async function updateResource(id, patch) {
  const existing = await query('SELECT id FROM resources WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (!existing[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '资源不存在', httpStatus: 404 });

  const fields = [];
  const params = [];

  if (patch.categoryId !== undefined) {
    if (!patch.categoryId) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '分类不能为空', httpStatus: 400 });
    await ensureCategoryExists(Number(patch.categoryId));
    fields.push('category_id = ?');
    params.push(Number(patch.categoryId));
  }
  if (patch.name !== undefined) {
    if (!patch.name) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '资源名称不能为空', httpStatus: 400 });
    fields.push('name = ?');
    params.push(patch.name);
  }
  if (patch.type !== undefined) {
    if (!patch.type) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '资源类型不能为空', httpStatus: 400 });
    assertResourceType(patch.type);
    fields.push('type = ?');
    params.push(patch.type);
  }
  if (patch.description !== undefined) {
    fields.push('description = ?');
    params.push(patch.description || null);
  }
  if (patch.stock !== undefined) {
    fields.push('stock = ?');
    params.push(Number(patch.stock) || 0);
  }
  if (patch.needAudit !== undefined) {
    fields.push('need_audit = ?');
    params.push(Number(patch.needAudit) ? 1 : 0);
  }
  if (patch.status !== undefined) {
    fields.push('status = ?');
    params.push(Number(patch.status) ? 1 : 0);
  }

  if (fields.length === 0) return;
  await query(`UPDATE resources SET ${fields.join(', ')} WHERE id = ?`, [...params, id]);
}

async function deleteResource(id) {
  const existing = await query('SELECT id FROM resources WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (!existing[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '资源不存在', httpStatus: 404 });
  await query('UPDATE resources SET is_deleted = 1, status = 0 WHERE id = ?', [id]);
}

async function publishResource(id, on) {
  const existing = await query('SELECT id FROM resources WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (!existing[0]) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '资源不存在', httpStatus: 404 });
  await query('UPDATE resources SET status = ? WHERE id = ?', [on ? 1 : 0, id]);
}

async function getResourceForOrder(resourceId) {
  const rows = await query(
    'SELECT id, category_id, name, type, stock, need_audit, status, is_deleted FROM resources WHERE id = ? LIMIT 1',
    [resourceId]
  );
  return rows[0] || null;
}

module.exports = {
  listAdminResources,
  listUserResources,
  getUserResourceDetail,
  createResource,
  updateResource,
  deleteResource,
  publishResource,
  getResourceForOrder
};
