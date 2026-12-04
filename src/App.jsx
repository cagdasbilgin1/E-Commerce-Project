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
import { springAccounts } from './api/accountApi';
import { verifyAccount } from './store/actions/accountActions';
import { verifyToken } from './store/actions/clientActions';
import { fetchCategories } from './store/actions/productActions';

const PreviousOrdersPage = lazy(() => import('./pages/PreviousOrdersPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));

function App() {
  const dispatch = useDispatch();

  const user = useSelector(state => state.client.user);
  const accountUser = useSelector(state => state.client.accountUser);
  const [checkingSession, setCheckingSession] = useState(true);
  const [checkingAccount, setCheckingAccount] = useState(springAccounts);

  useEffect(() => {
    const controller = new AbortController();
    dispatch(verifyToken(controller.signal)).finally(() => {
      if (!controller.signal.aborted) setCheckingSession(false);
    });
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
            <Route exact path="/cart" component={ShoppingCartPage} />
            <Route exact path={["/checkout", "/orders"]} render={({ location, match }) => {
              if (checkingSession) return <p role="status" className="p-8">Checking your session…</p>;
              if (!user.email) return <Redirect to={{ pathname: springAccounts ? '/workintech-login' : '/login', state: { from: location } }} />;
              return (
                <Suspense fallback={<p role="status" className="p-8">Loading…</p>}>
                  {match.path === '/orders' ? <PreviousOrdersPage key={user.email} /> : <CheckoutPage />}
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
            {springAccounts && <Route exact path="/workintech-login" render={() => <LoginPage workintech />} />}
            {springAccounts && <Route exact path={['/profile', '/profile/workintech-signup']} render={({ location }) => {
              const account = accountUser.email ? accountUser : user;
              if (!account.email && (checkingAccount || checkingSession)) return <p role="status" className="p-8">Checking your session…</p>;
              if (!account.email) return <Redirect to={{ pathname: '/login', state: { from: location } }} />;
              return location.pathname === '/profile'
                ? <ProfilePage account={account} workintechAccount={user} />
                : <SignupPage workintech email={account.email} />;
            }} />}
            {springAccounts && <Route exact path="/verify-email" component={EmailVerificationPage} />}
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
