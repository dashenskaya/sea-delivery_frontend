import axios from 'axios';
import { Api } from './generated/SeaRoutesApi';
import { TOKEN_KEY } from './auth';

export const seaRoutesApi = new Api({ baseURL: '/api', timeout: 10000 });
// Наличие JWT в браузере не восстанавливает состояние пользователя в Redux.
let authenticated = false;
export function setApiAuthenticated(value: boolean) { authenticated = value; }
seaRoutesApi.instance.interceptors.request.use(config => {
  const token = authenticated ? localStorage.getItem(TOKEN_KEY) : null;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  else config.headers.delete('Authorization');
  return config;
});
export function apiError(error: unknown): string {
  if (!axios.isAxiosError(error)) return 'Не удалось выполнить запрос.';
  switch (error.response?.status) {
    case 400: return 'Проверьте введённые данные и формат файлов.';
    case 401: return 'Войдите в систему: токен недействителен или истёк.';
    case 403: return 'Недостаточно прав для этого действия.';
    case 404: return 'Морской маршрут не найден.';
    case 409: return 'У вас уже есть черновик. Продолжите его заполнение.';
    default: return 'Сервис недоступен. Попробуйте ещё раз.';
  }
}
export function backendUnavailable(error: unknown): boolean {
  return axios.isAxiosError(error) && (!error.response || error.response.status >= 500);
}
