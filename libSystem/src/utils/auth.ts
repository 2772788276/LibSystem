import Taro from '@tarojs/taro';

const TOKEN_KEY = 'user_token';
const PROFILE_KEY = 'user_profile';

export function getUserToken(): string {
  return Taro.getStorageSync(TOKEN_KEY) || '';
}

export function setUserToken(token: string) {
  Taro.setStorageSync(TOKEN_KEY, token);
}

export function getUserProfile(): any {
  return Taro.getStorageSync(PROFILE_KEY) || null;
}

export function setUserProfile(profile: any) {
  Taro.setStorageSync(PROFILE_KEY, profile);
}

export function clearAuth() {
  Taro.removeStorageSync(TOKEN_KEY);
  Taro.removeStorageSync(PROFILE_KEY);
}
