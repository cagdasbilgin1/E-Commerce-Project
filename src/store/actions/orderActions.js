import { axiosInstance } from '../../api/axiosInstance';
import { orderTotals } from '../cartTotals';
import { isExpired } from '../cardPayment';
import { expireSession } from './clientActions';
import { ORDER_STARTED, ORDER_FAILED, ORDER_COMPLETED } from './shoppingCartActions';

export const placeOrder = (card, cardNumber, ccv) => async (dispatch, getState) => {
  const { cart, address, payment, submittingOrder } = getState().shoppingCart;
  if (submittingOrder) return false;

  const products = cart.filter(item => item.checked).map(({ product, count, detail }) => ({
    product_id: product.id,
    count,
    detail: detail ?? product.detail ?? product.description ?? product.name ?? '',
  }));

  if (!products.length || !address.shippingId || !address.billingId || payment.cardId !== card.id) {
    throw new Error('Select products, an address and a card before placing your order.');
  }
  if (!/^[1-9]\d{12,18}$/.test(cardNumber) || !/^\d{3,4}$/.test(ccv) || isExpired(card.expire_month, card.expire_year)) {
    throw new Error('Check the card number, expiry date and security code.');
  }

  const payload = {
    address_id: address.shippingId,
    order_date: new Date().toISOString(),
    card_no: cardNumber,
    card_name: card.name_on_card,
    card_expire_month: Number(card.expire_month),
    card_expire_year: Number(card.expire_year),
    card_ccv: Number(ccv),
    price: orderTotals(cart).grandTotalCents / 100,
    products,
  };
  // Emit the API's numeric card_no without rounding 16–19 digit identifiers in JavaScript.
  const body = JSON.stringify(payload).replace(/"card_no":"(\d+)"/, '"card_no":$1');
  dispatch({ type: ORDER_STARTED });
  try {
    await axiosInstance.post('/order', body, { headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    dispatch({ type: ORDER_FAILED });
    if (err.response?.status === 401) dispatch(expireSession());
    throw new Error(err.response ? 'Your order was not accepted. Please check your details.' :
      'We could not confirm your order. Check its status before trying again.');
  }
  dispatch({ type: ORDER_COMPLETED, payload: cart.map(({ product, count }) => ({ id: product.id, count })) });
  return true;
};
