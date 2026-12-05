import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { placeOrder } from '../store/actions/orderActions';

export default function PlaceOrderForm({ busy }) {
  const dispatch = useDispatch();
  const history = useHistory();
  const [error, setError] = useState('');
  const attempt = useRef(null);
  const hasProducts = useSelector(state => state.shoppingCart.cart.some(item => item.checked));

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (await dispatch(placeOrder(attempt))) {
        history.replace('/order-complete', { placed: true });
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <button type="submit" disabled={busy || !hasProducts} className="rounded bg-[#23856D] px-5 py-2 font-semibold text-white disabled:opacity-50">
        {busy ? 'Placing order…' : 'Place order'}
      </button>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </form>
  );
}
