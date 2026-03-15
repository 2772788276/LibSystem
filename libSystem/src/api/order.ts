import { request } from '@/utils/request';
import type { Order } from '@/types/domain';

export function createOrder(data: {
  resource_id: number;
  start_time: string;
  end_time: string;
  quantity: number;
  purpose: string;
}) {
  return request('/api/orders', {
    method: 'POST',
    data,
  });
}

export function listOrders(params?: { status?: string }): Promise<Order[]> {
  return request('/api/orders', {
    data: params,
  }).then((res: any) => res.items || []);
}

export function cancelOrder(id: number) {
  return request(`/api/orders/${id}/cancel`, {
    method: 'POST',
  });
}
