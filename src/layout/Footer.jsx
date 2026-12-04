import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#252B42] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-10 px-6 py-12">
        <Link to="/" className="text-2xl font-bold">Bandage</Link>
        <nav aria-label="Store" className="grid gap-2 text-sm">
          <h2 className="mb-1 font-bold">Store</h2>
          <Link to="/shop">Shop</Link><Link to="/cart">Shopping cart</Link><Link to="/orders">Order history</Link>
        </nav>
        <nav aria-label="Company" className="grid gap-2 text-sm">
          <h2 className="mb-1 font-bold">Company</h2>
          <Link to="/about">About us</Link><Link to="/team">Our team</Link><Link to="/contact">Contact us</Link>
        </nav>
      </div>
    </footer>
  );
}
