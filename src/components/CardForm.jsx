import { isExpired } from '../store/cardPayment';
import { useState } from 'react';

const control = 'mt-1 block w-full rounded border border-gray-300 bg-white p-2.5 font-normal';

export default function CardForm({ card, busy, onSave, onCancel }) {
  const [error, setError] = useState('');
  const original = String(card?.card_no ?? '').replace(/[ -]/g, '');
  const canKeepNumber = /^\d{13,19}$/.test(original);

  function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const card_no = values.get('card_no').replace(/[ -]/g, '') || original;
    const expire_month = Number(values.get('expire_month'));
    const expire_year = Number(values.get('expire_year'));
    const name_on_card = values.get('name_on_card').trim();
    if (!/^\d{13,19}$/.test(card_no)) return setError('Enter a card number with 13 to 19 digits.');
    if (isExpired(expire_month, expire_year)) return setError('Choose a current or future expiry date.');
    if (!name_on_card) return setError('Enter the cardholder name.');
    setError('');
    onSave({ card_no, expire_month, expire_year, name_on_card, ...(card ? { id: card.id } : {}) });
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded border border-gray-200 bg-gray-50 p-4">
      <fieldset disabled={busy}>
        <legend className="mb-3 font-bold">{card ? 'Edit card' : 'New card'}</legend>
        <div className="grid grid-cols-2 gap-3 text-sm font-semibold">
          <label className="col-span-2">Card number
            <input name="card_no" inputMode="numeric" autoComplete="cc-number" className={control}
              required={!canKeepNumber} placeholder={card ? '•••• ' + original.slice(-4) : undefined} />
          </label>
          <label className="col-span-2">Name on card
            <input name="name_on_card" autoComplete="cc-name" required defaultValue={card?.name_on_card} className={control} />
          </label>
          <label>Expiry month
            <select name="expire_month" autoComplete="cc-exp-month" required defaultValue={Number(card?.expire_month) || ''} className={control}>
              <option value="">Month</option>
              {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>)}
            </select>
          </label>
          <label>Expiry year
            <input type="number" name="expire_year" autoComplete="cc-exp-year" min={new Date().getFullYear()} max="9999"
              required defaultValue={card?.expire_year} placeholder="YYYY" className={control} />
          </label>
        </div>
        {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
        <div className="mt-4 flex gap-4">
          <button type="submit" className="rounded bg-[#23856D] px-4 py-2 font-semibold text-white">Save card</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
