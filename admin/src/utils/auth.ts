export type AdminUser = {
  id: number;
  username: string;
};

const TOKEN_KEY = 'libsystem_admin_token';
const USER_KEY = 'libsystem_admin_user';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getAdminUser(): AdminUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function setAdminUser(user: AdminUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAdminUser() {
  localStorage.removeItem(USER_KEY);
}

export function logoutAdmin() {
  clearAdminToken();
  clearAdminUser();
}
