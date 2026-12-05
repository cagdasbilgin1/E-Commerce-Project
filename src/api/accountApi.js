import axios from 'axios';

const sessionKey = 'bandageAccountToken';

function accountStorage() {
  return sessionStorage.getItem(sessionKey) ? sessionStorage : localStorage;
}

export const accountToken = () => accountStorage().getItem(sessionKey);

export function setAccountToken(token, rememberMe) {
  localStorage.removeItem(sessionKey);
  sessionStorage.removeItem(sessionKey);
  if (token) (rememberMe ? localStorage : sessionStorage).setItem(sessionKey, token);
}

export const accountApi = axios.create({ baseURL: '/api/auth', timeout: 75000 });
export const commerceApi = axios.create({ baseURL: '/api/commerce', timeout: 75000 });

commerceApi.interceptors.request.use(config => {
  const token = accountToken();
  if (token && !config.headers.has('Authorization')) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});
