import { accountApi } from '../../api/accountApi';

export const SET_ROLES = 'SET_ROLES';
export const SET_THEME = 'SET_THEME';
export const SET_LANGUAGE = 'SET_LANGUAGE';

export const setTheme = theme => ({ type: SET_THEME, payload: theme });
export const setLanguage = language => ({ type: SET_LANGUAGE, payload: language });

export const fetchRoles = signal => async (dispatch, getState) => {
  if (getState().client.roles.length > 0) return;
  const { data } = await accountApi.get('/roles', { signal });
  if (!signal.aborted && Array.isArray(data) && data.length) {
    dispatch({ type: SET_ROLES, payload: data });
  }
};
