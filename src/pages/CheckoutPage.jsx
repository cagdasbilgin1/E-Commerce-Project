import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AddressForm from '../components/AddressForm';
import CardPayment from '../components/CardPayment';
import OrderSummary from '../components/OrderSummary';
import { commerceApi } from '../api/accountApi';
import { expireAccount } from '../store/actions/accountActions';
import { setAddress } from '../store/actions/shoppingCartActions';

const endpoint = '/user/address';
const roles = { shipping: 'Shipping address', billing: 'Billing address' };

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const submitting = useSelector(state => state.shoppingCart.submittingOrder);
  const saved = useSelector(state => state.shoppingCart.address);
  const [selection, setSelection] = useState(saved);
  const [sameAddress, setSameAddress] = useState(saved.sameAddress ?? true);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState(null);
  const [payment, setPayment] = useState(false);

  const pendingSelection = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    commerceApi.get(endpoint, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setAddresses(data);
        const pending = pendingSelection.current;
        if (pending) {
          const added = data.filter(item => !pending.previousIds.has(item.id));
          const created = data.find(item => item.id === pending.id) ?? (added.length === 1 ? added[0] : null);
          if (created) setSelection(prev => ({ ...prev, [pending.role + 'Id']: created.id }));
          pendingSelection.current = null;
        }
      })
      .catch(err => {
        if (controller.signal.aborted) return;
        if (err.response?.status === 401) dispatch(expireAccount(err));
        else {
          setAddresses([]);
          setError('Could not load saved addresses.');
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [refresh, dispatch]);

  const shipping = addresses.find(item => item.id === selection.shippingId);
  const billing = sameAddress ? shipping : addresses.find(item => item.id === selection.billingId);
  const canContinue = shipping && billing && !loading && !busy && !editor;
  function reload() {
    setLoading(true);
    setError('');
    setRefresh(value => value + 1);
  }

  async function mutate(request, newAddressRole) {
    setBusy(true);
    setError('');
    try {
      const response = await request();
      if (newAddressRole) {
        pendingSelection.current = { role: newAddressRole, id: response.data?.id, previousIds: new Set(addresses.map(item => item.id)) };
      }
      setEditor(null);
      reload();
    } catch (err) {
      if (err.response?.status === 401) dispatch(expireAccount(err));
      else setError(err.response?.data?.message ?? 'Could not save the change. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function continueToPayment() {
    if (!canContinue) return;
    dispatch(setAddress({ shippingId: shipping.id, billingId: billing.id, sameAddress }));
    setPayment(true);
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 text-[#252B42] md:px-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <Link to="/cart" className="text-sm font-semibold text-[#23856D]">Back to cart</Link>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <ol aria-label="Checkout steps" className="mb-6 flex rounded-lg border border-gray-200 font-semibold">
            {['1. Address', '2. Payment'].map((label, i) => (
              <li key={label} aria-current={Number(payment) === i ? 'step' : undefined}
                className="flex-1 border-b-2 border-transparent p-4 text-gray-500 aria-[current=step]:border-[#23856D] aria-[current=step]:text-[#23856D]">{label}</li>
            ))}
          </ol>
          {payment ? (
            <section className="rounded-lg border border-gray-200 p-5">
              <h2 className="text-xl font-bold">Payment</h2>
              <p className="mt-3">Shipping: {shipping?.title} · Billing: {billing?.title}</p>
              <CardPayment />
              <button type="button" disabled={submitting} onClick={() => setPayment(false)} className="mt-4 font-semibold text-[#23856D]">Back to addresses</button>
            </section>
          ) : (
            <>
              <label className="mb-5 flex items-center gap-2">
                <input type="checkbox" checked={sameAddress} disabled={!!editor || busy}
                  onChange={event => setSameAddress(event.target.checked)} /> Use shipping address for billing
              </label>
              {loading && <p role="status">Loading addresses…</p>}
              {error && <div role="alert" className="my-3 text-red-700">{error}{!editor &&
                <button type="button" onClick={reload} className="ml-3 underline">Reload addresses</button>}</div>}
              {!loading && Object.entries(roles).filter(([role]) => role === 'shipping' || !sameAddress).map(([role, heading]) => (
                <fieldset key={role} disabled={busy || !!editor} className="mb-4 rounded-lg border border-gray-200 p-4">
                  <legend className="px-1 font-bold">{heading}</legend>
                  <button type="button" onClick={() => setEditor({ role })} className="mb-3 rounded border border-[#23856D] px-3 py-2 text-sm font-semibold text-[#23856D]">Add Address</button>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {addresses.map(item => (
                      <div key={item.id} className="rounded border border-gray-200 p-3 has-checked:border-[#23856D]">
                        <label className="flex cursor-pointer items-center gap-2 font-semibold">
                          <input type="radio" name={role} checked={selection[role + 'Id'] === item.id}
                            onChange={() => setSelection(prev => ({ ...prev, [role + 'Id']: item.id }))} />{item.title}
                        </label>
                        <p className="mt-2 text-sm">{item.name} {item.surname} · {item.phone}</p>
                        <p className="my-2 whitespace-pre-line break-words text-sm text-gray-600">{item.neighborhood}{'\n'}{item.district} / {item.city}</p>
                        <div className="flex gap-4 text-sm underline">
                          <button type="button" onClick={() => setEditor({ role, address: item })}>Edit</button>
                          <button type="button" onClick={() => {
                            if (window.confirm(`Delete ${item.title} from your saved addresses?`)) {
                              mutate(() => commerceApi.delete(`${endpoint}/${encodeURIComponent(item.id)}`));
                            }
                          }}>Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </fieldset>
              ))}
              {editor && <AddressForm address={editor.address} busy={busy} onCancel={() => { setEditor(null); setError(''); }}
                onSave={payload => mutate(() => editor.address ? commerceApi.put(endpoint, payload) : commerceApi.post(endpoint, payload), editor.address ? null : editor.role)} />}
            </>
          )}
        </div>
        <OrderSummary>
          {!payment && <button type="button" disabled={!canContinue} onClick={continueToPayment}
            className="mt-5 w-full rounded bg-[#23856D] px-4 py-3 font-semibold text-white disabled:bg-gray-100 disabled:text-gray-500">Continue to payment</button>}
        </OrderSummary>
      </div>
    </section>
  );
}
