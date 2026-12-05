import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect, Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import 'react-toastify/dist/ReactToastify.css';
import Header from './layout/Header';
import Footer from './layout/Footer';
import PageContent from './layout/PageContent';
import HomePage from './pages/HomePage';
import ShoppingCartPage from './pages/ShoppingCartPage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ContactPage from './pages/ContactPage';
import TeamPage from './pages/TeamPage';
import AboutPage from './pages/AboutPage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import EmailVerificationPage from './pages/EmailVerificationPage';
import ProfilePage from './pages/ProfilePage';
import { verifyAccount } from './store/actions/accountActions';
import { fetchCategories } from './store/actions/productActions';

const PreviousOrdersPage = lazy(() => import('./pages/PreviousOrdersPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));

function App() {
  const dispatch = useDispatch();

  const accountUser = useSelector(state => state.client.accountUser);
  const [checkingAccount, setCheckingAccount] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    dispatch(verifyAccount(controller.signal)).finally(() => {
      if (!controller.signal.aborted) setCheckingAccount(false);
    });
    dispatch(fetchCategories());
    return () => controller.abort();
  }, [dispatch]);

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Header />
        <PageContent>
          <Switch>
            <Route exact path="/">
              <HomePage />
            </Route>
            <Route exact path={["/shop", "/shop/:gender/:categoryName/:categoryId"]}>
              <ShopPage />
            </Route>
            <Route exact path={["/shop/:gender/:categoryName/:categoryId/:productNameSlug/:productId", "/product/:productId"]}>
              <ProductDetailPage />
            </Route>
            <Route exact path="/workintech-login" render={({ location }) => {
              const from = location.state?.from;
              return <Redirect to={['/checkout', '/orders', '/profile'].includes(from?.pathname) ? from : '/checkout'} />;
            }} />
            <Route exact path={["/cart", "/checkout", "/orders"]} render={({ location, match }) => {
              if (checkingAccount) return <p role="status" className="p-8">Checking your session…</p>;
              if (!accountUser.email) return <Redirect to={{ pathname: '/login', state: { from: location } }} />;
              if (match.path === '/cart') return <ShoppingCartPage />;
              return (
                <Suspense fallback={<p role="status" className="p-8">Loading…</p>}>
                  {match.path === '/orders' ? <PreviousOrdersPage key={accountUser.id} /> : <CheckoutPage key={accountUser.id} />}
                </Suspense>
              );
            }} />
            <Route exact path="/order-complete" render={({ location }) => location.state?.placed ? (
              <section className="mx-auto max-w-xl px-6 py-16 text-center text-[#252B42]">
                <h1 className="text-3xl font-bold">Congratulations! Your order is confirmed.</h1>
                <Link to="/shop" className="mt-6 inline-block rounded bg-[#23856D] px-5 py-3 font-semibold text-white">Continue shopping</Link>
              </section>
            ) : <Redirect to="/cart" />} />
            <Route path="/contact">
              <ContactPage />
            </Route>
            <Route path="/team">
              <TeamPage />
            </Route>
            <Route path="/about">
              <AboutPage />
            </Route>
            <Route path="/signup">
              <SignupPage />
            </Route>
            <Route exact path="/profile" render={({ location }) => {
              if (checkingAccount) return <p role="status" className="p-8">Checking your session…</p>;
              if (!accountUser.email) return <Redirect to={{ pathname: '/login', state: { from: location } }} />;
              return <ProfilePage account={accountUser} />;
            }} />
            <Route exact path="/verify-email" component={EmailVerificationPage} />
            <Route path="/login">
              <LoginPage />
            </Route>
            {/* Add more routes here */}
          </Switch>
        </PageContent>
        <Footer />
        <ToastContainer position="bottom-right" />
      </div>
    </Router>
  );
}

export default App;
