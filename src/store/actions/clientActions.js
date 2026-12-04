export const SET_USER = 'SET_USER';
export const SET_ROLES = 'SET_ROLES';
export const SET_THEME = 'SET_THEME';
export const SET_LANGUAGE = 'SET_LANGUAGE';

export const setUser = (user) => ({ type: SET_USER, payload: user });
export const setRoles = (roles, source) => ({ type: SET_ROLES, payload: roles, source });
export const setTheme = (theme) => ({ type: SET_THEME, payload: theme });
export const setLanguage = (language) => ({ type: SET_LANGUAGE, payload: language });

// Thunk action creator
import { axiosInstance } from '../../api/axiosInstance';
import { accountApi } from '../../api/accountApi';

import { setAddress, setPayment } from './shoppingCartActions';
import md5 from 'md5';
import { toast } from 'react-toastify';

export const fetchRoles = (signal, workintech = false) => async (dispatch, getState) => {
  const source = workintech ? 'workintechRoles' : 'roles';
  const roles = getState().client[source];
  if (roles.length > 0) return;

  const api = workintech ? axiosInstance : accountApi;
  const { data } = await api.get('/roles', { signal });
  const available = Array.isArray(data)
    ? (workintech ? data.filter(role => role.code === 'customer' || role.code === 'store') : data)
    : [];
  if (available.length === 0) {
    throw new Error('No signup roles are available');
  }
  if (!signal?.aborted) dispatch(setRoles(available, source));
};

export const loginUser = (credentials, rememberMe, history) => async (dispatch) => {
  try {
    const response = await axiosInstance.post('/login', credentials);
    const { token, ...userData } = response.data;
    
    // Hash email for gravatar
    const emailHash = md5(userData.email.trim().toLowerCase());
    const gravatarUrl = `https://www.gravatar.com/avatar/${emailHash}?d=mp`;
    userData.gravatar = gravatarUrl;
    

    if (rememberMe) {
      localStorage.setItem('token', token);
      sessionStorage.removeItem('token');
    } else {
      sessionStorage.setItem('token', token);
      localStorage.removeItem('token');
    }

    // Setup token for subsequent requests
    axiosInstance.defaults.headers.common['Authorization'] = token;
    
    dispatch(setUser(userData));
    toast.success('Logged in successfully!');
    
    const from = history.location.state?.from;
    const returnToApp = from?.pathname?.startsWith('/') && !from.pathname.startsWith('//') && from.pathname !== '/login';
    history.replace(returnToApp ? from : '/');

    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Login failed!');
    throw error;
  }
};

export const verifyToken = (signal) => async (dispatch) => {
  const storage = sessionStorage.getItem('token') ? sessionStorage : localStorage;
  const token = storage.getItem('token');
  
  if (!token) return; // No token, do nothing

  // Put token to axios authorization header
  axiosInstance.defaults.headers.common['Authorization'] = token;

  try {
    const response = await axiosInstance.get('/verify', { signal });
    if (signal?.aborted) return;
    const { token: newToken, ...userData } = response.data;

    // Renew token in localStorage & axios header
    storage.setItem('token', newToken || token);
    axiosInstance.defaults.headers.common['Authorization'] = newToken || token;

    // Hash email for gravatar
    const emailHash = md5(userData.email.trim().toLowerCase());
    userData.gravatar = `https://www.gravatar.com/avatar/${emailHash}?d=mp`;

    // Put User object to reducer
    dispatch(setUser(userData));
  } catch {
    if (signal?.aborted) return;
    // If token is not authorized, delete token from localStorage and axios header
    storage.removeItem('token');
    delete axiosInstance.defaults.headers.common['Authorization'];
    console.error('Token verification failed, user logged out.');
  }
};

export const expireSession = () => dispatch => {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
  delete axiosInstance.defaults.headers.common.Authorization;
  dispatch(setAddress({}));
  dispatch(setPayment({}));
  dispatch(setUser({}));
};
