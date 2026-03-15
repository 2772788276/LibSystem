import Taro from '@tarojs/taro';
import { getUserToken } from '@/utils/auth';

// 假设本地后端运行在 3001 端口
const BASE_URL = 'http://127.0.0.1:3001';

export async function request(url: string, options: any = {}) {
  const token = getUserToken();
  const header: any = {
    'Content-Type': 'application/json',
    ...options.header,
  };

  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await Taro.request({
      url: `${BASE_URL}${url}`,
      method: options.method || 'GET',
      data: options.data,
      header,
    });

    if (res.statusCode >= 200 && res.statusCode < 300) {
      const data = res.data;
      if (data.code === 0) {
        return data.data;
      } else {
        throw new Error(data.message || '请求失败');
      }
    } else if (res.statusCode === 401) {
      Taro.removeStorageSync('user_token');
      Taro.removeStorageSync('user_profile');
      Taro.redirectTo({ url: '/pages/login/index' });
      throw new Error('未登录或登录已过期');
    } else {
      throw new Error(res.data?.message || '服务器错误');
    }
  } catch (error: any) {
    console.error('Request Error:', error);
    Taro.showToast({
      title: error.message || '网络错误',
      icon: 'none',
    });
    throw error;
  }
}
