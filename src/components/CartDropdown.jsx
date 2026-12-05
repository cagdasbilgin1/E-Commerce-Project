import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useSelector } from 'react-redux';

const CartDropdown = () => {
  const cart = useSelector(state => state.shoppingCart.cart);
  const signedIn = useSelector(state => Boolean(state.client.accountUser.email));
  const itemCount = cart.reduce((total, item) => total + item.count, 0);
  const label = `Shopping cart, ${itemCount} items`;
  const triggerClass = 'flex cursor-pointer list-none items-center gap-1 text-sm [&::-webkit-details-marker]:hidden';
  const indicator = <>
    <ShoppingCart aria-hidden="true" className="h-6 w-6 md:h-4 md:w-4" />
    <span aria-live="polite">{itemCount}</span>
  </>;

  if (!signedIn) {
    return <Link to="/cart" aria-label={label} className={triggerClass}>{indicator}</Link>;
  }

  return (
    <details className="relative">
      <summary aria-label={label} className={triggerClass}>{indicator}</summary>
      <div className="absolute right-0 z-50 mt-3 w-64 max-w-[calc(100vw-4rem)] rounded border border-gray-200 bg-white p-4 text-sm text-[#252B42] shadow-lg sm:w-72">
        <h2 className="mb-2 font-bold">Shopping cart</h2>
        {cart.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <ul className="max-h-72 divide-y divide-gray-200 overflow-y-auto">
            {cart.map(({ count, product }) => (
              <li key={product.id} className="flex items-center gap-3 py-2">
                {product.images?.[0]?.url && (
                  <img src={product.images[0].url} alt="" className="h-10 w-10 shrink-0 object-contain" />
                )}
                <span className="min-w-0 flex-1 wrap-break-word">{product.name}</span>
                <span className="shrink-0">Qty: {count}</span>
              </li>
            ))}
          </ul>
        )}
        <Link
          to="/cart"
          onClick={event => { event.currentTarget.closest('details').open = false; }}
          className="mt-3 block rounded bg-[#23856D] px-4 py-2 text-center font-bold text-white hover:bg-[#17634f]"
        >
          View cart
        </Link>
      </div>
    </details>
  );
};

export default CartDropdown;
