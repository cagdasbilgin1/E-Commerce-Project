import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const category = useSelector(state => state.product.categories.find(item => item.id === product.category_id));
  if (!category) {
    return <div className="p-4 text-center text-[#737373]">{product.name}</div>;
  }

  const slug = product.name.toLocaleLowerCase('tr').replaceAll('ı', 'i')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const path = `/shop/${category.gender === 'k' ? 'kadin' : 'erkek'}/${category.code.split(':')[1]}/${category.id}/${slug}/${product.id}`;
  return (
    <Link to={{ pathname: path, state: { fromProductCard: true } }} className="flex flex-col items-center justify-center p-4 w-full h-full transition-transform hover:scale-105 cursor-pointer">
      <div className="w-[200px] h-[200px] flex items-center justify-center mb-4 bg-white">
        <img src={product.images?.[0]?.url} alt={product.name} className="max-w-full max-h-full object-contain" />
      </div>
      <h3 className="font-bold text-[#252B42] text-base text-center">{product.name}</h3>
      <p className="font-bold text-[#737373] text-sm mt-1 text-center">{product.description?.slice(0, 30)}…</p>
      <div className="flex items-center gap-2 mt-2">
        <span className="text-[#BDBDBD] font-bold line-through">${(product.price * 1.2).toFixed(2)}</span>
        <span className="text-[#23856D] font-bold">${product.price.toFixed(2)}</span>
      </div>
    </Link>
  );
};

export default ProductCard;
