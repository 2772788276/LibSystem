import { request } from '@/utils/request';

export function mockLogin(data: { name: string; userNo?: string }) {
  return request('/api/user/mock-login', {
    method: 'POST',
    data,
  });
}

export function getUserInfo() {
  return request('/api/user/info');
}
