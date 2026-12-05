export const ORDER_STARTED = 'ORDER_STARTED';
export const ORDER_FAILED = 'ORDER_FAILED';
export const ORDER_COMPLETED = 'ORDER_COMPLETED';
export const ADD_TO_CART = 'ADD_TO_CART';
export const SET_CART = 'SET_CART';
export const RESET_CART = 'RESET_CART';
export const SET_PAYMENT = 'SET_PAYMENT';
export const SET_ADDRESS = 'SET_ADDRESS';

export const setCart = cart => ({ type: SET_CART, payload: cart });
export const resetCart = ({ keepItems = false } = {}) => ({ type: RESET_CART, keepItems });
export const setPayment = payment => ({ type: SET_PAYMENT, payload: payment });
export const setAddress = address => ({ type: SET_ADDRESS, payload: address });
