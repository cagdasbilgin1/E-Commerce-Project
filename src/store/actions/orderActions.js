import { accountToken, commerceApi } from '../../api/accountApi';
import { orderTotals } from '../cartTotals';
import { queueCartRequest } from '../cartRequests';
import { expireAccount } from './accountActions';
import { ORDER_STARTED, ORDER_FAILED, ORDER_COMPLETED } from './shoppingCartActions';

export const placeOrder = attempt => (dispatch, getState) => {
  if (getState().shoppingCart.submittingOrder) return false;
  const token = accountToken();
  dispatch({ type: ORDER_STARTED });

  return queueCartRequest(async () => {
    if (accountToken() !== token) return false;
    const { cart, address, payment } = getState().shoppingCart;
    const selected = cart.filter(item => item.checked);
    if (!selected.length || !address.shippingId || !address.billingId || !payment.cardId) {
      dispatch({ type: ORDER_FAILED });
      throw new Error('Select products, an address and a test card before placing your order.');
    }

    const payload = {
      address_id: address.shippingId,
      billing_address_id: address.billingId,
      card_id: payment.cardId,
      installments: payment.installments,
      price: orderTotals(cart).grandTotalCents / 100,
      products: selected.map(({ product, count, detail }) => ({
        product_id: product.id, count, ...(detail ? { detail } : {}),
      })),
    };

    const signature = JSON.stringify(payload);
    if (attempt.current?.signature !== signature) {
      attempt.current = { signature, key: crypto.randomUUID() };
    }

    try {
      await commerceApi.post('/order', { ...payload, request_key: attempt.current.key }, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      if (accountToken() !== token) return false;
      dispatch({ type: ORDER_FAILED });
      if (error.response?.status === 401) dispatch(expireAccount(error));
      throw new Error(error.response?.data?.message ?? (error.response
        ? 'Your order was not accepted. Check your details.'
        : 'We could not confirm your order. You can retry this checkout.'));
    }
    if (accountToken() !== token) return false;
    dispatch({ type: ORDER_COMPLETED, payload: selected.map(({ product, count }) => ({ id: product.id, count })) });
    return true;
  });
};
