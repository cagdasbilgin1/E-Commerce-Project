import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { placeOrder } from '../store/actions/orderActions';

export default function PlaceOrderForm({ card, busy }) {
  const dispatch = useDispatch();
  const history = useHistory();
  const [error, setError] = useState('');
  const hasProducts = useSelector(state => state.shoppingCart.cart.some(item => item.checked));
  const savedNumber = String(card.card_no ?? '').replace(/[ -]/g, '');
  const needsNumber = !/^[1-9]\d{12,18}$/.test(savedNumber) ||
    (typeof card.card_no === 'number' && !Number.isSafeInteger(card.card_no));

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const number = needsNumber ? fields.get('number').replace(/[ -]/g, '') : savedNumber;
    if (needsNumber && typeof card.card_no === 'string' && /\d{4}$/.test(savedNumber) && !number.endsWith(savedNumber.slice(-4))) {
      setError('Enter the number of the selected card.');
      return;
    }
    setError('');
    try {
      if (await dispatch(placeOrder(card, number, fields.get('ccv')))) {
        history.replace('/order-complete', { placed: true });
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <fieldset disabled={busy || !hasProducts} className="flex flex-wrap items-end gap-3">
        {needsNumber && <label className="text-sm font-semibold">Confirm card number
          <input name="number" inputMode="numeric" autoComplete="cc-number" required className="mt-1 block rounded border p-2" />
        </label>}
        <label className="text-sm font-semibold">Security code (CVV)
          <input name="ccv" type="password" inputMode="numeric" autoComplete="cc-csc" pattern="[0-9]{3,4}" maxLength={4}
            required className="mt-1 block w-28 rounded border border-gray-300 p-2" />
        </label>
        <button type="submit" disabled={busy || !hasProducts} className="rounded bg-[#23856D] px-5 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? 'Placing order…' : 'Place order'}
        </button>
      </fieldset>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </form>
  );
}
