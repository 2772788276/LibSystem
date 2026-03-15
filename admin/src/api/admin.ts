import { request } from './client';
import type { PageResult } from './types';

export type AdminLoginResult = {
  token: string;
  admin: {
    id: number;
    username: string;
  };
};

export type Category = {
  id: number;
  name: string;
  sort: number;
  status: 0 | 1;
  created_at: string;
  updated_at: string;
};

export type Resource = {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  type: '场地' | '设备' | '资料';
  description: string | null;
  stock: number;
  need_audit: 0 | 1;
  status: 0 | 1;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: number;
  order_no: string;
  user_id: number;
  user_no: string;
  user_name: string;
  resource_id: number;
  resource_name: string;
  resource_type: '场地' | '设备' | '资料';
  quantity: number;
  start_time: string | null;
  end_time: string | null;
  remark: string | null;
  status: '待审批' | '已通过' | '已拒绝' | '已取消';
  audit_admin_id: number | null;
  audit_reason: string | null;
  audited_at: string | null;
  cancel_reason: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
};

export function adminLogin(body: { username: string; password: string }) {
  return request<AdminLoginResult>('/api/admin/login', { method: 'POST', body, skipAuth: true });
}

export function listAdminCategories(query: {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: 0 | 1 | '';
}) {
  return request<PageResult<Category>>('/api/admin/categories', { method: 'GET', query });
}

export function createCategory(body: { name: string; sort?: number; status?: 0 | 1 }) {
  return request<{ id: number }>('/api/admin/categories', { method: 'POST', body });
}

export function updateCategory(id: number, body: Partial<{ name: string; sort: number; status: 0 | 1 }>) {
  return request<null>(`/api/admin/categories/${id}`, { method: 'PUT', body });
}

export function deleteCategory(id: number) {
  return request<null>(`/api/admin/categories/${id}`, { method: 'DELETE' });
}

export function listAdminResources(query: {
  page?: number;
  pageSize?: number;
  keyword?: string;
  categoryId?: number | '';
  status?: 0 | 1 | '';
}) {
  return request<PageResult<Resource>>('/api/admin/resources', { method: 'GET', query });
}

export function createResource(body: {
  categoryId: number;
  name: string;
  type: Resource['type'];
  description?: string;
  stock?: number;
  needAudit?: 0 | 1;
  status?: 0 | 1;
}) {
  return request<{ id: number }>('/api/admin/resources', { method: 'POST', body });
}

export function updateResource(
  id: number,
  body: Partial<{
    categoryId: number;
    name: string;
    type: Resource['type'];
    description: string;
    stock: number;
    needAudit: 0 | 1;
    status: 0 | 1;
  }>
) {
  return request<null>(`/api/admin/resources/${id}`, { method: 'PUT', body });
}

export function deleteResource(id: number) {
  return request<null>(`/api/admin/resources/${id}`, { method: 'DELETE' });
}

export function publishResource(id: number) {
  return request<null>(`/api/admin/resources/${id}/publish`, { method: 'POST' });
}

export function unpublishResource(id: number) {
  return request<null>(`/api/admin/resources/${id}/unpublish`, { method: 'POST' });
}

export function listAdminOrders(query: {
  page?: number;
  pageSize?: number;
  status?: Order['status'] | '';
  resourceId?: number | '';
  userId?: number | '';
}) {
  return request<PageResult<Order>>('/api/admin/orders', { method: 'GET', query });
}

export function approveOrder(id: number, body: { reason?: string }) {
  return request<null>(`/api/admin/orders/${id}/approve`, { method: 'POST', body });
}

export function rejectOrder(id: number, body: { reason: string }) {
  return request<null>(`/api/admin/orders/${id}/reject`, { method: 'POST', body });
}

