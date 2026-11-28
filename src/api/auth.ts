import axios from 'axios';

export const TOKEN_KEY = 'sea_routes_access_token';
// Вход и выход: только axios, без thunk и кодогенерации.
export const authApi = axios.create({ baseURL: '/api', timeout: 10000 });
export interface AuthResponse { access_token: string; user_id: number; login: string }
export function login(login: string, password: string) {
  return authApi.post<AuthResponse>('/auth', { login, password });
}
export function logout() {
  return authApi.post('/logout', null, {
    headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) ?? ''}` },
  });
}
