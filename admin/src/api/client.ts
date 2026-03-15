import { logoutAdmin, getAdminToken } from '../utils/auth';
import type { ApiResponse } from './types';

export class ApiError extends Error {
  code?: number;
  status?: number;

  constructor(message: string, opts?: { code?: number; status?: number }) {
    super(message);
    this.name = 'ApiError';
    this.code = opts?.code;
    this.status = opts?.status;
  }
}

function buildQuery(params?: Record<string, unknown>) {
  if (!params) return '';
  const entries: [string, string][] = [];
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    entries.push([k, String(v)]);
  }
  const qs = new URLSearchParams(entries).toString();
  return qs ? `?${qs}` : '';
}

export async function request<T>(
  path: string,
  options?: {
    method?: string;
    query?: Record<string, unknown>;
    body?: unknown;
    headers?: Record<string, string>;
    skipAuth?: boolean;
  }
) {
  const url = `${import.meta.env.VITE_API_BASE ?? ''}${path}${buildQuery(options?.query)}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers ?? {})
  };

  if (!options?.skipAuth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method: options?.method ?? (options?.body ? 'POST' : 'GET'),
    headers,
    body: options?.body ? JSON.stringify(options.body) : undefined
  });

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await res.json()) as ApiResponse<T>;
  } catch {
    payload = null;
  }

  const status = res.status;
  const code = payload?.code;
  const message = payload?.message || (res.ok ? '成功' : '请求失败');

  if (status === 401 || code === 40100) {
    logoutAdmin();
    if (location.pathname !== '/login') {
      location.href = '/login';
    }
    throw new ApiError('未登录或登录已过期', { code, status });
  }

  if (!res.ok || !payload || payload.code !== 0) {
    throw new ApiError(message, { code, status });
  }

  return payload.data;
}
