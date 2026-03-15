const crypto = require('crypto');
const { withTransaction, query } = require('../db');
const { AppError } = require('../errors/AppError');
const { ErrorCodes } = require('../errors/codes');
const { OrderStatus, ResourceTypes } = require('../domain/constants');
const { getResourceForOrder } = require('./resource.service');

function genOrderNo() {
  const ts = new Date();
  const yyyy = String(ts.getFullYear());
  const mm = String(ts.getMonth() + 1).padStart(2, '0');
  const dd = String(ts.getDate()).padStart(2, '0');
  const hh = String(ts.getHours()).padStart(2, '0');
  const mi = String(ts.getMinutes()).padStart(2, '0');
  const ss = String(ts.getSeconds()).padStart(2, '0');
  const rand = crypto.randomBytes(4).toString('hex');
  return `${yyyy}${mm}${dd}${hh}${mi}${ss}${rand}`;
}

function parseDateTime(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

function toMysqlDateTime3(d) {
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

async function createOrder({ userId, resourceId, quantity, startTime, endTime, remark }) {
  const resource = await getResourceForOrder(resourceId);
  if (!resource || resource.is_deleted) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '资源不存在', httpStatus: 404 });
  if (!resource.status) throw new AppError({ code: ErrorCodes.CONFLICT, message: '资源已下架，暂不可下单', httpStatus: 409 });

  const q = Number(quantity) || 1;
  if (q <= 0) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '数量不合法', httpStatus: 400 });

  const start = parseDateTime(startTime);
  const end = parseDateTime(endTime);
  if (resource.type === ResourceTypes.Venue) {
    if (!start || !end) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请选择预约开始与结束时间', httpStatus: 400 });
    if (end.getTime() <= start.getTime())
      throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '结束时间必须晚于开始时间', httpStatus: 400 });
  }

  const initialStatus = resource.need_audit ? OrderStatus.Pending : OrderStatus.Approved;

  return withTransaction(async (conn) => {
    const [resourceRows] = await conn.execute(
      'SELECT id, type, stock, need_audit, status, is_deleted FROM resources WHERE id = ? FOR UPDATE',
      [resourceId]
    );
    const lockedResource = resourceRows[0];
    if (!lockedResource || lockedResource.is_deleted) {
      throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '资源不存在', httpStatus: 404 });
    }
    if (!lockedResource.status) {
      throw new AppError({ code: ErrorCodes.CONFLICT, message: '资源已下架，暂不可下单', httpStatus: 409 });
    }

    if (lockedResource.type === ResourceTypes.Equipment) {
      const [reserveRows] = await conn.execute(
        'SELECT COALESCE(SUM(quantity), 0) AS reserved FROM orders WHERE resource_id = ? AND status IN (?, ?)',
        [resourceId, OrderStatus.Pending, OrderStatus.Approved]
      );
      const reserved = Number(reserveRows[0]?.reserved || 0);
      const stock = Number(lockedResource.stock || 0);
      const available = stock - reserved;
      if (q > available) {
        throw new AppError({
          code: ErrorCodes.CONFLICT,
          message: `库存不足，可用数量：${Math.max(0, available)}`,
          httpStatus: 409
        });
      }
    }

    if (lockedResource.type === ResourceTypes.Venue) {
      const startStr = toMysqlDateTime3(start);
      const endStr = toMysqlDateTime3(end);
      const [conflictRows] = await conn.execute(
        `SELECT COUNT(1) AS c
         FROM orders
         WHERE resource_id = ?
           AND status IN (?, ?)
           AND start_time < ?
           AND end_time > ?`,
        [resourceId, OrderStatus.Pending, OrderStatus.Approved, endStr, startStr]
      );
      const conflictCount = Number(conflictRows[0]?.c || 0);
      if (conflictCount > 0) {
        throw new AppError({ code: ErrorCodes.CONFLICT, message: '该时间段已被占用，请更换时间', httpStatus: 409 });
      }
    }

    const orderNo = genOrderNo();
    const startStr = start ? toMysqlDateTime3(start) : null;
    const endStr = end ? toMysqlDateTime3(end) : null;

    const [result] = await conn.execute(
      `INSERT INTO orders (order_no, user_id, resource_id, quantity, start_time, end_time, remark, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderNo, userId, resourceId, q, startStr, endStr, remark || null, initialStatus]
    );

    return { id: result.insertId, orderNo, status: initialStatus };
  });
}

async function listUserOrders({ userId, status, offset, limit }) {
  const params = [userId];
  let where = 'WHERE o.user_id = ?';
  if (status) {
    where += ' AND o.status = ?';
    params.push(status);
  }

  const totalRows = await query(`SELECT COUNT(1) AS c FROM orders o ${where}`, params);
  const total = Number(totalRows[0]?.c || 0);

  const rows = await query(
    `SELECT o.id, o.order_no, o.user_id, u.name AS user_name, u.user_no,
            o.resource_id, r.name AS resource_name, r.type AS resource_type,
            o.quantity, o.start_time, o.end_time, o.remark, o.status, o.audit_reason, o.cancel_reason,
            o.created_at, o.updated_at
     FROM orders o
     JOIN users u ON u.id = o.user_id
     JOIN resources r ON r.id = o.resource_id
     ${where}
     ORDER BY o.id DESC
     LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params
  );

  return { total, items: rows };
}

async function listAdminOrders({ status, resourceId, userId, offset, limit }) {
  const params = [];
  let where = 'WHERE 1=1';
  if (status) {
    where += ' AND o.status = ?';
    params.push(status);
  }
  if (resourceId) {
    where += ' AND o.resource_id = ?';
    params.push(Number(resourceId));
  }
  if (userId) {
    where += ' AND o.user_id = ?';
    params.push(Number(userId));
  }

  const totalRows = await query(`SELECT COUNT(1) AS c FROM orders o ${where}`, params);
  const total = Number(totalRows[0]?.c || 0);

  const rows = await query(
    `SELECT o.id, o.order_no, o.user_id, u.user_no, u.name AS user_name,
            o.resource_id, r.name AS resource_name, r.type AS resource_type,
            o.quantity, o.start_time, o.end_time, o.remark, o.status,
            o.audit_admin_id, o.audit_reason, o.audited_at,
            o.cancel_reason, o.cancelled_at,
            o.created_at, o.updated_at
     FROM orders o
     JOIN users u ON u.id = o.user_id
     JOIN resources r ON r.id = o.resource_id
     ${where}
     ORDER BY o.id DESC
     LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params
  );

  return { total, items: rows };
}

async function cancelUserOrder({ userId, orderId, reason }) {
  if (!reason) throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入取消原因', httpStatus: 400 });
  const rows = await query('SELECT id, status FROM orders WHERE id = ? AND user_id = ? LIMIT 1', [orderId, userId]);
  const order = rows[0];
  if (!order) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '订单不存在', httpStatus: 404 });
  if (order.status === OrderStatus.Cancelled) return;
  if (order.status === OrderStatus.Rejected) throw new AppError({ code: ErrorCodes.CONFLICT, message: '已拒绝订单不可取消', httpStatus: 409 });

  await query(
    'UPDATE orders SET status = ?, cancel_reason = ?, cancelled_at = CURRENT_TIMESTAMP(3) WHERE id = ? AND user_id = ?',
    [OrderStatus.Cancelled, reason, orderId, userId]
  );
}

async function auditOrder({ adminId, orderId, action, reason }) {
  if (action === 'reject' && !reason) {
    throw new AppError({ code: ErrorCodes.BAD_REQUEST, message: '请输入拒绝理由', httpStatus: 400 });
  }

  const rows = await query('SELECT id, status FROM orders WHERE id = ? LIMIT 1', [orderId]);
  const order = rows[0];
  if (!order) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '订单不存在', httpStatus: 404 });
  if (order.status !== OrderStatus.Pending) {
    throw new AppError({ code: ErrorCodes.CONFLICT, message: '仅待审批订单可审核', httpStatus: 409 });
  }

  const nextStatus = action === 'approve' ? OrderStatus.Approved : OrderStatus.Rejected;
  await query(
    'UPDATE orders SET status = ?, audit_admin_id = ?, audit_reason = ?, audited_at = CURRENT_TIMESTAMP(3) WHERE id = ?',
    [nextStatus, adminId, reason || null, orderId]
  );
}

async function cancelAdminOrder({ adminId, orderId, reason }) {
  const rows = await query('SELECT id, status FROM orders WHERE id = ? LIMIT 1', [orderId]);
  const order = rows[0];
  if (!order) throw new AppError({ code: ErrorCodes.NOT_FOUND, message: '订单不存在', httpStatus: 404 });
  if (order.status === OrderStatus.Cancelled) return;
  if (order.status === OrderStatus.Rejected) throw new AppError({ code: ErrorCodes.CONFLICT, message: '已拒绝订单无需取消', httpStatus: 409 });

  await query(
    'UPDATE orders SET status = ?, cancel_reason = ?, cancelled_at = CURRENT_TIMESTAMP(3), audit_admin_id = ? WHERE id = ?',
    [OrderStatus.Cancelled, reason || '管理员取消', adminId, orderId]
  );
}

module.exports = {
  createOrder,
  listUserOrders,
  listAdminOrders,
  cancelUserOrder,
  auditOrder,
  cancelAdminOrder
};
