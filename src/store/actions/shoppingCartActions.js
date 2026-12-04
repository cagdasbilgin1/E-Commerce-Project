export const ORDER_STARTED = 'ORDER_STARTED';
export const ORDER_FAILED = 'ORDER_FAILED';
export const ORDER_COMPLETED = 'ORDER_COMPLETED';
export const ADD_TO_CART = 'ADD_TO_CART';
export const DECREASE_CART_COUNT = 'DECREASE_CART_COUNT';
export const TOGGLE_CART_ITEM = 'TOGGLE_CART_ITEM';
export const REMOVE_CART_ITEM = 'REMOVE_CART_ITEM';
export const SET_CART = 'SET_CART';
export const SET_PAYMENT = 'SET_PAYMENT';
export const SET_ADDRESS = 'SET_ADDRESS';

export const addToCart = (product) => ({ type: ADD_TO_CART, payload: product });
export const decreaseCartCount = (id) => ({ type: DECREASE_CART_COUNT, payload: id });
export const toggleCartItem = (id) => ({ type: TOGGLE_CART_ITEM, payload: id });
export const removeCartItem = (id) => ({ type: REMOVE_CART_ITEM, payload: id });
export const setCart = (cart) => ({ type: SET_CART, payload: cart });
export const setPayment = (payment) => ({ type: SET_PAYMENT, payload: payment });
export const setAddress = (address) => ({ type: SET_ADDRESS, payload: address });
