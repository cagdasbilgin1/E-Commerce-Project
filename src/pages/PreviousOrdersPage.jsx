import { Fragment, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { commerceApi } from '../api/accountApi';
import { expireAccount } from '../store/actions/accountActions';
import { currency } from '../store/cartTotals';

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const cell = 'px-2 py-3 sm:px-4';

function formatDate(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime()) ? dateFormat.format(date) : '—';
}

function OrderDetails({ order }) {
  const products = order.products ?? [];
  return (
    <div>
      <dl className="grid gap-2 p-3 text-sm sm:grid-cols-3">
        <div><dt className="font-semibold">Shipping address</dt><dd>{order.shipping_address?.title}</dd></div>
        <div><dt className="font-semibold">Billing address</dt><dd>{order.billing_address?.title}</dd></div>
        <div><dt className="font-semibold">Demo payment</dt><dd>
          •••• {order.card_last_four} · {order.installments === 1 ? 'Single payment' : `${order.installments} installments`}
        </dd></div>
      </dl>
      <table aria-label={`Items in order ${order.id}`} className="w-full text-left text-sm">
        <thead className="text-gray-600"><tr>
          <th scope="col" className={cell}>Product</th>
          <th scope="col" className={cell}>Details</th>
          <th scope="col" className={cell}>Quantity</th>
        </tr></thead>
        <tbody>{products.map(item => (
          <tr key={item.product_id} className="border-t border-gray-200">
            <th scope="row" className={cell}>{item.name}</th>
            <td className={cell}>{item.detail || '—'}</td>
            <td className={cell}>{item.count}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export default function PreviousOrdersPage() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    commerceApi.get('/order', { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (!Array.isArray(data)) throw new Error('Invalid order list');
      setOrders([...data].sort((a, b) => Date.parse(b.order_date) - Date.parse(a.order_date)));
    }).catch(err => {
      if (controller.signal.aborted) return;
      if (err.response?.status === 401) dispatch(expireAccount(err));
      else setFailed(true);
    });
    return () => controller.abort();
  }, [attempt, dispatch]);

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 text-[#252B42] sm:px-8">
      <h1 className="mb-6 text-3xl font-bold">Previous orders</h1>
      {failed ? (
        <div role="alert">Could not load your orders. <button type="button" className="font-semibold text-[#23856D] underline"
          onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>Try again</button></div>
      ) : !orders ? <p role="status">Loading orders…</p> : orders.length === 0 ? (
        <div className="rounded-lg border border-gray-200 p-6">
          <p>You have no previous orders.</p>
          <Link to="/shop" className="mt-3 inline-block font-semibold text-[#23856D]">Continue shopping</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table aria-label="Previous orders" className="w-full text-left text-sm">
            <thead className="bg-gray-50"><tr>
              {['Order', 'Date', 'Total', 'Details'].map(label => <th key={label} scope="col" className={cell}>{label}</th>)}
            </tr></thead>
            <tbody>{orders.map(order => {
              const open = expanded === order.id;
              return (
                <Fragment key={order.id}>
                  <tr className="border-t border-gray-200">
                    <th scope="row" className={cell}>#{order.id}</th>
                    <td className={cell}>{formatDate(order.order_date)}</td>
                    <td className={cell}>{order.price != null ? currency.format(order.price) : '—'}</td>
                    <td className={cell}>
                      <button type="button" aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} details for order ${order.id}`}
                        onClick={() => setExpanded(open ? null : order.id)} className="font-semibold text-[#23856D] underline">
                        {open ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>
                  {open && <tr className="bg-gray-50"><td colSpan={4} className="p-2 sm:p-4"><OrderDetails order={order} /></td></tr>}
                </Fragment>
              );
            })}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
