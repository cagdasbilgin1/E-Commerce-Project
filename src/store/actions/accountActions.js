import { accountApi, accountToken, setAccountToken } from '../../api/accountApi';
import { finishGuestImport, queueCartRequest, restoreSavedCart } from '../cartRequests';
import { resetCart, setCart } from './shoppingCartActions';

export const SET_ACCOUNT_USER = 'SET_ACCOUNT_USER';

function guestItems(getState) {
  const { client, shoppingCart } = getState();
  return client.accountUser.id ? [] : shoppingCart.cart;
}

function showAccountCart(dispatch, user, cart) {
  finishGuestImport(user.id);
  dispatch(resetCart());
  dispatch(setCart(cart));
  dispatch({ type: SET_ACCOUNT_USER, payload: user });
}

export const loginAccount = (credentials, rememberMe) => async (dispatch, getState) => {
  const { data } = await accountApi.post('/login', { ...credentials, rememberMe });
  const cart = await restoreSavedCart(data.token, data.user.id, () => guestItems(getState));
  setAccountToken(data.token, rememberMe);
  showAccountCart(dispatch, data.user, cart);
};

export const verifyAccount = signal => async (dispatch, getState) => {
  const token = accountToken();
  if (!token) return;

  try {
    const { data } = await accountApi.get('/session', { signal, headers: { Authorization: `Bearer ${token}` } });
    if (accountToken() !== token || signal?.aborted) return;
    if (getState().client.accountUser.id === data.id) {
      dispatch({ type: SET_ACCOUNT_USER, payload: data });
      return;
    }
    const cart = await restoreSavedCart(token, data.id, () => guestItems(getState));
    if (accountToken() === token && !signal?.aborted) showAccountCart(dispatch, data, cart);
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

export const expireAccount = error => (dispatch, getState) => {
  if (error && error.config?.headers?.get('Authorization') !== `Bearer ${accountToken()}`) return;
  endSession(dispatch, !getState().client.accountUser.id);
};

export const logoutAccount = () => dispatch => {
  const token = accountToken();
  endSession(dispatch, false);
  if (token) {
    queueCartRequest(() => accountApi.post('/logout', null, {
      headers: { Authorization: `Bearer ${token}` },
    })).catch(() => {});
  }
};
