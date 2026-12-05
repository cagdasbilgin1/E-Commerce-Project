import { ORDER_STARTED, ORDER_FAILED, ORDER_COMPLETED, ADD_TO_CART, DECREASE_CART_COUNT, TOGGLE_CART_ITEM, REMOVE_CART_ITEM, SET_CART, RESET_CART, SET_PAYMENT, SET_ADDRESS } from '../actions/shoppingCartActions.js';

const initialState = {
  submittingOrder: false,
  cart: [],
  payment: {},
  address: {}
};

const shoppingCartReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TO_CART: {
      const product = action.payload;
      const existingItem = state.cart.find(item => String(item.product.id) === String(product.id));

      const cart = existingItem
        ? state.cart.map(item => item === existingItem ? { ...item, count: item.count + 1 } : item)
        : [...state.cart, { count: 1, checked: true, product }];

      return { ...state, cart };
    }
    case DECREASE_CART_COUNT:
      return {
        ...state,
        cart: state.cart.map(item => String(item.product.id) === String(action.payload) && item.count > 1
          ? { ...item, count: item.count - 1 } : item),
      };
    case TOGGLE_CART_ITEM:
      return {
        ...state,
        cart: state.cart.map(item => String(item.product.id) === String(action.payload)
          ? { ...item, checked: !item.checked } : item),
      };
    case REMOVE_CART_ITEM:
      return { ...state, cart: state.cart.filter(item => String(item.product.id) !== String(action.payload)) };
    case ORDER_STARTED:
      return { ...state, submittingOrder: true };
    case ORDER_FAILED:
      return { ...state, submittingOrder: false };
    case ORDER_COMPLETED: {
      // Clear the checkout snapshot, retaining quantities added while the request was in flight.
      const quantities = new Map(action.payload.map(item => [String(item.id), item.count]));
      const cart = state.cart.flatMap(item => {
        const count = item.count - (quantities.get(String(item.product.id)) ?? 0);
        return count > 0 ? [{ ...item, count }] : [];
      });
      return { ...initialState, cart };
    }
    case SET_CART:
      return { ...state, cart: action.payload };
    case RESET_CART:
      return action.keepItems ? { ...initialState, cart: state.cart } : initialState;
    case SET_PAYMENT:
      return { ...state, payment: action.payload };
    case SET_ADDRESS:
      return { ...state, address: action.payload };
    default:
      return state;
  }
};

export default shoppingCartReducer;
