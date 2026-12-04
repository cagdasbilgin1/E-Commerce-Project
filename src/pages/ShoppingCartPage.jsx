import { Minus, Plus, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import OrderSummary from '../components/OrderSummary';
import { currency, selectedTotalCents, lineTotalCents } from '../store/cartTotals';
import { Link, useHistory } from 'react-router-dom';
import { addToCart, decreaseCartCount, removeCartItem, toggleCartItem } from '../store/actions/shoppingCartActions';

const quantityButton = 'inline-flex size-8 items-center justify-center rounded hover:bg-slate-100 disabled:opacity-30';

const ShoppingCartPage = () => {
  const cart = useSelector(state => state.shoppingCart.cart);
  const dispatch = useDispatch();
  const history = useHistory();
  const totalCents = selectedTotalCents(cart);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 text-[#252B42] md:px-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Shopping cart</h1>
        <Link to="/shop" className="text-sm font-semibold text-[#23856D] hover:underline">Continue shopping</Link>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table aria-label="Shopping cart items" className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-[#53606D]">
              <tr>
                <th scope="col" className="px-2 sm:px-4"><span className="sr-only">Selected</span></th>
                <th scope="col" className="py-4 pr-2">Product</th>
                <th scope="col" className="hidden px-3 sm:table-cell">Unit price</th>
                <th scope="col" className="px-1 text-center">Quantity</th>
                <th scope="col" className="px-2 text-right">Subtotal</th>
                <th scope="col" className="px-1"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cart.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center">Your cart is empty.</td></tr>
              )}
              {cart.map(item => {
                const { product, checked, count } = item;
                return (
                  <tr key={product.id}>
                    <td className="px-2 sm:px-4">
                      <input type="checkbox" checked={checked} aria-label={`Select ${product.name}`}
                        onChange={() => dispatch(toggleCartItem(product.id))} className="size-4 accent-[#23856D]" />
                    </td>
                    <th scope="row" className="py-4 pr-2">
                      <div className="flex items-center gap-3">
                        {product.images?.[0]?.url && <img src={product.images[0].url} alt="" className="hidden size-14 object-contain sm:block" />}
                        <div>{product.name}<span className="block font-normal text-gray-600 sm:hidden">{currency.format(product.price)} each</span></div>
                      </div>
                    </th>
                    <td className="hidden px-3 tabular-nums sm:table-cell">{currency.format(product.price)}</td>
                    <td className="px-1 text-center">
                      <div className="inline-flex items-center rounded-md border border-gray-200">
                        <button type="button" className={quantityButton} disabled={count <= 1}
                          aria-label={`Decrease quantity of ${product.name}`} onClick={() => dispatch(decreaseCartCount(product.id))}>
                          <Minus size={15} />
                        </button>
                        <span className="min-w-4 tabular-nums">{count}</span>
                        <button type="button" className={quantityButton} aria-label={`Increase quantity of ${product.name}`}
                          onClick={() => dispatch(addToCart(product))}><Plus size={15} /></button>
                      </div>
                    </td>
                    <td className="px-2 text-right font-semibold tabular-nums">{currency.format(lineTotalCents(item) / 100)}</td>
                    <td className="px-1 text-center">
                      <button type="button" aria-label={`Remove ${product.name}`} onClick={() => dispatch(removeCartItem(product.id))}
                        className="inline-flex size-8 items-center justify-center rounded text-gray-500 hover:bg-red-50 hover:text-red-700"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-gray-200 bg-gray-50 font-bold">
              <tr>
                <th scope="row" colSpan={6} className="p-4 text-right">
                  Selected total <output className="ml-4 text-lg text-[#23856D]">{currency.format(totalCents / 100)}</output>
                </th>
              </tr>
            </tfoot>
          </table>
        </div>
        <OrderSummary>
          <button type="button" disabled={!cart.some(item => item.checked)} onClick={() => history.push('/checkout')}
            className="mt-5 w-full rounded bg-[#23856D] px-4 py-3 font-semibold text-white disabled:bg-gray-100 disabled:text-gray-600">
            Create Order
          </button>
        </OrderSummary>
      </div>
    </section>
  );
};

export default ShoppingCartPage;
