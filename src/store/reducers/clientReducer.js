import { SET_ROLES, SET_THEME, SET_LANGUAGE } from '../actions/clientActions';

import { SET_ACCOUNT_USER } from '../actions/accountActions';

const initialState = {
  accountUser: {},
  addressList: [],
  creditCards: [],
  roles: [],
  theme: 'light',
  language: 'en'
};

const clientReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_ACCOUNT_USER:
      return { ...state, accountUser: action.payload };
    case SET_ROLES:
      return { ...state, roles: action.payload };
    case SET_THEME:
      return { ...state, theme: action.payload };
    case SET_LANGUAGE:
      return { ...state, language: action.payload };
    default:
      return state;
  }
};

export default clientReducer;
