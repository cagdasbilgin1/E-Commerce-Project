import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { axiosInstance } from '../api/axiosInstance';
import { expireSession } from '../store/actions/clientActions';
import { setPayment } from '../store/actions/shoppingCartActions';
import { currency, orderTotals } from '../store/cartTotals';
import { hasDemoInstallments, isExpired, installmentCounts } from '../store/cardPayment';
import PlaceOrderForm from './PlaceOrderForm';
import CardForm from './CardForm';

const endpoint = '/user/card';
const lastFour = card => String(card.card_no).slice(-4);
const usable = card => !isExpired(card.expire_month, card.expire_year);

function paymentAmount(cents, count) {
  const base = Math.floor(cents / count);
  const extra = cents % count;
  if (!extra) return currency.format(base / 100) + (count > 1 ? ' each' : '');
  return `${extra} × ${currency.format((base + 1) / 100)} + ${count - extra} × ${currency.format(base / 100)}`;
}

export default function CardPayment() {
  const dispatch = useDispatch();
  const store = useStore();
  const payment = useSelector(state => state.shoppingCart.payment);
  const submitting = useSelector(state => state.shoppingCart.submittingOrder);
  const grandTotal = useSelector(state => orderTotals(state.shoppingCart.cart).grandTotalCents);
  const [cards, setCards] = useState([]);
  const [editor, setEditor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const added = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    axiosInstance.get(endpoint, { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      const previous = store.getState().shoppingCart.payment;
      const available = data.filter(usable);
      const newCards = added.current ? available.filter(card => !added.current.ids.has(card.id)) : [];
      const created = available.find(card => card.id === added.current?.id) ?? (newCards.length === 1 ? newCards[0] : null);
      const selected = created ?? available.find(card => card.id === previous.cardId) ?? available[0];
      const keepPlan = selected && selected.id === previous.cardId && installmentCounts(selected).includes(previous.installments);
      dispatch(setPayment(selected ? { cardId: selected.id, installments: keepPlan ? previous.installments : 1 } : {}));
      added.current = null;
      setCards(data);
    }).catch(err => {
      if (controller.signal.aborted) return;
      if (err.response?.status === 401) dispatch(expireSession());
      else {
        setError('Could not load saved cards.');
        setFailed(true);
      }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision, dispatch, store]);

  function reload() {
    setLoading(true);
    setFailed(false);
    setError('');
    setRevision(value => value + 1);
  }

  async function change(request, creating = false) {
    setBusy(true);
    setError('');
    try {
      const { data } = await request();
      if (creating) added.current = { id: data?.id, ids: new Set(cards.map(card => card.id)) };
      setEditor(null);
      reload();
    } catch (err) {
      if (err.response?.status === 401) dispatch(expireSession());
      else setError('Could not save the change. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const selected = cards.find(card => card.id === payment.cardId);
  const counts = selected ? installmentCounts(selected) : [];
  const demo = selected && hasDemoInstallments(selected);
  return (
    <div className="mt-5 border-t border-gray-200 pt-4">
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {loading ? <p role="status">Loading cards…</p> : failed ? (
        <button type="button" className="underline" onClick={reload}>Reload cards</button>
      ) : editor ? (
        <CardForm card={editor.card} busy={busy} onCancel={() => { setError(''); setEditor(null); }}
          onSave={payload => change(() => editor.card ? axiosInstance.put(endpoint, payload) : axiosInstance.post(endpoint, payload), !editor.card)} />
      ) : (
        <>
          <fieldset disabled={busy || submitting}>
            <legend className="font-bold">Saved cards</legend>
            {cards.length === 0 && <p className="mt-2 text-sm">No saved cards.</p>}
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {cards.map(card => (
                <div key={card.id} className="rounded-lg border border-gray-200 p-3 has-checked:border-[#23856D]">
                  <label className="flex items-center gap-2 font-semibold">
                    <input type="radio" name="saved-card" checked={payment.cardId === card.id} disabled={!usable(card)}
                      onChange={() => dispatch(setPayment({ cardId: card.id, installments: 1 }))} />
                    •••• {lastFour(card)}
                  </label>
                  <p className="mt-2 text-sm">{card.name_on_card}</p>
                  <p className="text-sm text-gray-600">{card.expire_month}/{card.expire_year}{!usable(card) && ' · Expired'}</p>
                  <div className="mt-3 flex gap-4 text-sm underline">
                    <button type="button" onClick={() => { setError(''); setEditor({ card }); }}>Edit</button>
                    <button type="button" onClick={() => {
                      if (window.confirm(`Delete card ending in ${lastFour(card)}?`)) {
                        change(() => axiosInstance.delete(`${endpoint}/${encodeURIComponent(card.id)}`));
                      }
                    }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="mt-3 rounded border border-[#23856D] px-4 py-2 text-sm font-semibold text-[#23856D]"
              onClick={() => { setError(''); setEditor({}); }}>Add new card</button>
          </fieldset>
          {selected && <fieldset disabled={busy || submitting} className="mt-6">
            <legend className="font-bold">Payment options</legend>
            {counts.length > 1 && <p className="mt-2 text-sm text-gray-600">
              {demo ? 'Demo installments for this test card. ' : ''}
              The installment schedule is a preview. Workintech records the full order total.
            </p>}
            {counts.map(count => (
              <label key={count} className="flex items-center gap-2 border-b border-gray-200 py-3 text-sm">
                <input type="radio" name="installments" checked={payment.installments === count}
                  onChange={() => dispatch(setPayment({ cardId: selected.id, installments: count }))} />
                <span>{count === 1 ? 'Single payment' : `${count} installments${demo ? ' (demo)' : ''}`}</span>
                <span className="ml-auto text-right tabular-nums">{paymentAmount(grandTotal, count)}</span>
              </label>
            ))}
          </fieldset>}
          {selected && <PlaceOrderForm key={selected.id} card={selected} busy={submitting || busy} />}
        </>
      )}
    </div>
  );
}
