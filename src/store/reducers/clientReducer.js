import { SET_USER, SET_ROLES, SET_THEME, SET_LANGUAGE } from '../actions/clientActions';

import { SET_ACCOUNT_USER } from '../actions/accountActions';

const initialState = {
  user: {},
  accountUser: {},
  addressList: [],
  creditCards: [],
  roles: [],
  workintechRoles: [],
  theme: 'light',
  language: 'en'
};

const clientReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_USER:
      return { ...state, user: action.payload };
    case SET_ACCOUNT_USER:
      return { ...state, accountUser: action.payload };
    case SET_ROLES:
      return { ...state, [action.source ?? 'roles']: action.payload };
    case SET_THEME:
      return { ...state, theme: action.payload };
    case SET_LANGUAGE:
      return { ...state, language: action.payload };
    default:
      return state;
  }
};

export default clientReducer;
