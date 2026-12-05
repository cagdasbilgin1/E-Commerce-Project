import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams, useHistory, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { fetchProduct } from '../store/actions/productActions';
import { addToCart } from '../store/actions/cartItemActions';

const ProductDetailPage = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const history = useHistory();
  const location = useLocation();
  const [adding, setAdding] = useState(false);
  const detail = useSelector(state => state.product.detail);
  const current = detail.productId === productId;
  const product = current ? detail.product : null;
  const failed = current && detail.status === 'FAILED';

  useEffect(() => {
    const controller = new AbortController();
    dispatch(fetchProduct(productId, controller.signal));
    return () => controller.abort();
  }, [dispatch, productId]);

  const goBack = () => {
    if (location.state?.fromProductCard) history.goBack();
    else history.replace('/shop');
  };

  const addAndOpenCart = async () => {
    setAdding(true);
    try {
      if (await dispatch(addToCart(product)) && history.location === location) history.push('/cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="w-full flex flex-col bg-[#FAFAFA]">
      <nav aria-label="Breadcrumb" className="w-full py-10 px-6 md:px-12 max-w-[1440px] mx-auto flex items-center gap-4 text-sm font-bold text-[#252B42]">
        <button type="button" onClick={goBack} className="cursor-pointer text-[#23856D]">← Back</button>
        <Link to="/">Home</Link>
        <span aria-hidden="true">&gt;</span>
        <Link to="/shop">Shop</Link>
        <span aria-hidden="true">&gt;</span>
        <span aria-current="page">{product?.name ?? `Product ${productId}`}</span>
      </nav>

      <section className="w-full py-12 px-6 md:px-12 max-w-[1440px] mx-auto flex justify-center min-h-[50vh]">
        {!product && !failed && (
          <div role="status" className="flex items-center gap-2 text-[#252B42]">
            <Loader2 aria-hidden="true" className="animate-spin" /> Loading product…
          </div>
        )}
        {failed && <p role="alert">Unable to load this product.</p>}
        {product && (
          <div className="w-full max-w-4xl bg-white border border-[#E8E8E8] shadow-sm rounded-md p-8 md:p-16 flex flex-col md:flex-row items-center gap-12">
            {product.images?.[0]?.url && (
              <img src={product.images[0].url} alt={product.name} className="w-full md:w-1/2 aspect-square object-contain" />
            )}
            <div className="w-full md:w-1/2 text-left">
              <h1 className="text-2xl font-bold text-[#252B42] mb-4">{product.name}</h1>
              <div className="text-2xl font-bold text-[#252B42] mb-6">${product.price.toFixed(2)}</div>
              <p className="text-sm text-[#737373] mb-6">{product.description}</p>
              <p className="text-sm mb-4">Stock: {product.stock} · Rating: {product.rating} · Sold: {product.sell_count}</p>
              <button
                type="button"
                onClick={addAndOpenCart}
                disabled={adding}
                className="bg-[#23A6F0] text-white px-6 py-3 font-bold rounded hover:bg-blue-500 transition disabled:opacity-60"
              >
                {adding ? 'Adding…' : 'Add to Cart'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default ProductDetailPage;
