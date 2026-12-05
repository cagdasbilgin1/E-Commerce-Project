import { accountApi, accountToken, setAccountToken } from '../../api/accountApi';
import { setAddress, setPayment } from './shoppingCartActions';

export const SET_ACCOUNT_USER = 'SET_ACCOUNT_USER';

export const loginAccount = (credentials, rememberMe) => async dispatch => {
  const { data } = await accountApi.post('/login', { ...credentials, rememberMe });
  setAccountToken(data.token, rememberMe);
  dispatch({ type: SET_ACCOUNT_USER, payload: data.user });
};

export const verifyAccount = signal => async dispatch => {
  const token = accountToken();
  if (!token) return;

  try {
    const { data } = await accountApi.get('/session', { signal, headers: { Authorization: `Bearer ${token}` } });
    if (accountToken() === token && !signal?.aborted) {
      dispatch({ type: SET_ACCOUNT_USER, payload: data });
    }
  } catch (error) {
    if (error.response?.status === 401 && accountToken() === token && !signal?.aborted) {
      dispatch(expireAccount());
    }
  }
};

export const expireAccount = error => dispatch => {
  if (error && error.config?.headers?.get('Authorization') !== `Bearer ${accountToken()}`) return;
  setAccountToken(null);
  dispatch(setAddress({}));
  dispatch(setPayment({}));
  dispatch({ type: SET_ACCOUNT_USER, payload: {} });
};

export const logoutAccount = () => dispatch => {
  const token = accountToken();
  dispatch(expireAccount());
  if (token) accountApi.post('/logout', null, { headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
};
