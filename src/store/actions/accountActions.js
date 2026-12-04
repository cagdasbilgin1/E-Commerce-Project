import { accountApi, springAccounts } from '../../api/accountApi';

export const SET_ACCOUNT_USER = 'SET_ACCOUNT_USER';

const sessionKey = 'bandageAccountToken';

function clearAccountToken() {
  localStorage.removeItem(sessionKey);
  sessionStorage.removeItem(sessionKey);
}

function accountStorage() {
  return sessionStorage.getItem(sessionKey) ? sessionStorage : localStorage;
}

export const loginAccount = (credentials, rememberMe) => async dispatch => {
  const { data } = await accountApi.post('/login', { ...credentials, rememberMe });
  clearAccountToken();
  (rememberMe ? localStorage : sessionStorage).setItem(sessionKey, data.token);
  dispatch({ type: SET_ACCOUNT_USER, payload: data.user });
};

export const verifyAccount = signal => async dispatch => {
  if (!springAccounts) return;
  const storage = accountStorage();
  const token = storage.getItem(sessionKey);
  if (!token) return;

  try {
    const { data } = await accountApi.get('/session', { signal, headers: { Authorization: `Bearer ${token}` } });
    if (storage.getItem(sessionKey) === token && !signal.aborted) {
      dispatch({ type: SET_ACCOUNT_USER, payload: data });
    }
  } catch (error) {
    if (error.response?.status === 401 && storage.getItem(sessionKey) === token) storage.removeItem(sessionKey);
  }
};

export const logoutAccount = () => dispatch => {
  if (!springAccounts) return;
  const token = accountStorage().getItem(sessionKey);
  clearAccountToken();
  dispatch({ type: SET_ACCOUNT_USER, payload: {} });
  if (token) accountApi.post('/logout', null, { headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
};
