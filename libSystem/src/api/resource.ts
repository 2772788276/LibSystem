import { request } from '@/utils/request';
import type { Category, Resource } from '@/types/domain';

export function listCategories(): Promise<Category[]> {
  return request('/api/categories');
}

export function listResources(params: { category_id?: number; keyword?: string }): Promise<Resource[]> {
  return request('/api/resources', {
    data: params,
  }).then((res: any) => res.items || []);
}

export function getResourceDetail(id: number): Promise<Resource> {
  return request(`/api/resources/${id}`);
}
