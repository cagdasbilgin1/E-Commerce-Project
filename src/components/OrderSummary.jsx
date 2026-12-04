import { useSelector } from 'react-redux';
import { currency, orderTotals } from '../store/cartTotals';

export default function OrderSummary({ children }) {
  const cart = useSelector(state => state.shoppingCart.cart);
  const { totalCents, shippingCents, discountCents, grandTotalCents } = orderTotals(cart);

  return (
    <aside aria-labelledby="order-summary-title" className="rounded-lg border border-gray-200 bg-white p-5">
      <h2 id="order-summary-title" className="mb-5 text-xl font-bold">Order Summary</h2>
      <dl className="space-y-3 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <dt>Products total</dt><dd>{currency.format(totalCents / 100)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Shipping</dt><dd>{currency.format(shippingCents / 100)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Shipping discount</dt><dd>{discountCents ? currency.format(-discountCents / 100) : currency.format(0)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-gray-200 pt-4 text-base font-bold">
          <dt>Grand total</dt><dd aria-live="polite" className="text-[#23856D]">{currency.format(grandTotalCents / 100)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
