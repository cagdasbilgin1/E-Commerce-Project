import { accountApi, accountToken, setAccountToken } from '../../api/accountApi';
import { resetCart } from './shoppingCartActions';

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

function endSession(dispatch, keepItems) {
  setAccountToken(null);
  dispatch(resetCart({ keepItems }));
  dispatch({ type: SET_ACCOUNT_USER, payload: {} });
}

export const expireAccount = error => dispatch => {
  if (error && error.config?.headers?.get('Authorization') !== `Bearer ${accountToken()}`) return;
  endSession(dispatch, true);
};

export const logoutAccount = () => dispatch => {
  const token = accountToken();
  endSession(dispatch, false);
  if (token) accountApi.post('/logout', null, { headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
};
