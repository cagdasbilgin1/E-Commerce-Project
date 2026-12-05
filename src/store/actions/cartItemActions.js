import { toast } from 'react-toastify';
import { accountToken } from '../../api/accountApi';
import { changeSavedCart, queueCartRequest } from '../cartRequests';
import { expireAccount } from './accountActions';

import { ADD_TO_CART, setCart } from './shoppingCartActions';

function changeCart(change, productId, guestProduct) {
  return async (dispatch, getState) => {
    const token = accountToken();
    if (!getState().client.accountUser.id) {
      if (guestProduct) dispatch({ type: ADD_TO_CART, payload: guestProduct });
      return Boolean(guestProduct);
    }

    return queueCartRequest(async () => {
      try {
        const { data } = await changeSavedCart(token, change, [{ product_id: productId, count: 1 }]);
        if (accountToken() !== token) return false;
        dispatch(setCart(data));
        return true;
      } catch (error) {
        if (accountToken() !== token) return false;
        if (error.response?.status === 401) dispatch(expireAccount(error));
        toast.error(error.response?.data?.message ?? 'Could not update your cart. Check your connection and try again.');
        return false;
      }
    });
  };
}

export const addToCart = product => changeCart('ADD', product.id, product);
export const decreaseCartCount = id => changeCart('DECREASE', id);
export const toggleCartItem = id => changeCart('TOGGLE', id);
export const removeCartItem = id => changeCart('REMOVE', id);
