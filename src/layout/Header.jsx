import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, User, ChevronDown } from 'lucide-react';
import { expireSession } from '../store/actions/clientActions';
import { springAccounts } from '../api/accountApi';
import { logoutAccount } from '../store/actions/accountActions';
import CartDropdown from '../components/CartDropdown';

function AccountDropdown({ user }) {
  const dispatch = useDispatch();
  return (
    <details className="relative text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 font-bold text-[#252B42] [&::-webkit-details-marker]:hidden">
        {user.gravatar && <img src={user.gravatar} alt="" className="hidden size-8 rounded-full lg:block" />}
        <span className="max-w-20 truncate lg:max-w-32">{user.name || user.email}</span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </summary>
      <div className="absolute right-0 z-50 mt-2 grid w-40 rounded border border-gray-200 bg-white text-[#252B42] shadow-lg">
        {springAccounts && <Link to="/profile" onClick={event => { event.currentTarget.closest('details').open = false; }} className="p-3 hover:bg-gray-50">Profile</Link>}
        <Link to="/orders" onClick={event => { event.currentTarget.closest('details').open = false; }} className="p-3 hover:bg-gray-50">Previous orders</Link>
        <button type="button" className="p-3 text-left hover:bg-gray-50" onClick={() => { dispatch(logoutAccount()); dispatch(expireSession()); }}>Log out</button>
      </div>
    </details>
  );
}

const Header = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const categories = useSelector(state => state.product.categories);
  const user = useSelector(state => state.client.accountUser.email ? state.client.accountUser : state.client.user);

  const [categoriesOpen, setCategoriesOpen] = useState(false);
  function closeMenus() {
    setIsMenuOpen(false);
    setCategoriesOpen(false);
  }

  return (
    <header className="bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:flex-nowrap md:px-10">
        <Link to="/" onClick={closeMenus} className="text-2xl font-bold tracking-wide text-[#252B42]">Bandage</Link>
        <nav aria-label="Main" id="main-navigation" onClick={event => { if (event.target.closest('a')) closeMenus(); }}
          className={`${isMenuOpen ? 'flex' : 'hidden'} order-last w-full flex-col gap-4 text-sm font-semibold text-[#59616c] md:order-none md:flex md:w-auto md:flex-row md:items-center md:gap-5`}>
          <Link to="/">Home</Link>
          <div className="relative" onMouseEnter={() => setCategoriesOpen(true)} onMouseLeave={() => setCategoriesOpen(false)}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setCategoriesOpen(false); }}
            onKeyDown={event => { if (event.key === 'Escape') setCategoriesOpen(false); }}>
            <div className="flex items-center gap-1">
              <Link to="/shop">Shop</Link>
              <button type="button" aria-label="Shop categories" aria-expanded={categoriesOpen}
                onClick={() => setCategoriesOpen(true)}><ChevronDown className="size-4" /></button>
            </div>
            {categoriesOpen && <div className="z-50 mt-1 flex max-h-[60vh] gap-8 overflow-auto rounded border border-gray-200 bg-white p-4 md:absolute md:left-0 md:top-full md:mt-0 md:w-80 md:shadow-lg">
              {['k', 'e'].map(gender => (
                <div key={gender} className="flex flex-1 flex-col gap-2">
                  <h2 className="font-bold text-[#252B42]">{gender === 'k' ? 'Kadın' : 'Erkek'}</h2>
                  {categories.filter(category => category.gender === gender).map(category => (
                    <Link key={category.id} className="hover:text-[#23856D]"
                      to={`/shop/${gender === 'k' ? 'kadin' : 'erkek'}/${category.code.split(':')[1]}/${category.id}`}>{category.title}</Link>
                  ))}
                </div>
              ))}
            </div>}
          </div>
          <Link to="/about">About</Link><Link to="/team">Team</Link><Link to="/contact">Contact</Link>
        </nav>
        <div className="flex items-center gap-3 text-sm text-[#23856D]">
          {user?.email ? <AccountDropdown user={user} /> : (
            <div className="flex items-center gap-1 font-semibold">
              <User className="hidden size-4 lg:block" /><Link to={{ pathname: '/login', state: { from: location } }} onClick={closeMenus}>Login</Link>
              <span>/</span><Link to="/signup" onClick={closeMenus}>Register</Link>
            </div>
          )}
          <CartDropdown />
          <button type="button" aria-label="Navigation menu" aria-expanded={isMenuOpen} aria-controls="main-navigation"
            onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden"><Menu size={22} /></button>
        </div>
      </div>
    </header>
  );
};

export default Header;
