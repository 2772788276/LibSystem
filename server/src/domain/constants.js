const Roles = {
  Admin: 'admin',
  User: 'user'
};

const ResourceTypes = {
  Venue: '场地',
  Equipment: '设备',
  Material: '资料'
};

const OrderStatus = {
  Pending: '待审批',
  Approved: '已通过',
  Rejected: '已拒绝',
  Cancelled: '已取消'
};

module.exports = { Roles, ResourceTypes, OrderStatus };
