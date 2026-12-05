import { useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { verifyAccount } from '../store/actions/accountActions';
import { accountApi } from '../api/accountApi';

export default function EmailVerificationPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const history = useHistory();
  const token = location.hash.slice(1);
  const [email, setEmail] = useState(location.state?.email ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(location.state?.registered ? 'Check your inbox for the verification link.' : '');
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);

  async function submit(event, activation) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await accountApi.post(activation ? '/activate' : '/resend', activation ? { token } : { email });
      if (activation) {
        dispatch(verifyAccount());
        history.replace('/verify-email');
        setVerified(true);
        setMessage('Email verified. You can now sign in.');
      } else {
        setMessage('If the account is awaiting verification, check your inbox. Wait two minutes between requests.');
      }
    } catch (failure) {
      setError(failure.response?.data?.message ?? 'The request could not be completed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto my-12 w-full max-w-md rounded-lg border bg-white p-6">
      <h1 className="text-2xl font-bold">Verify your email</h1>
      {message && <p className="mt-4" role="status">{message}</p>}
      {error && <p className="mt-4 text-red-700" role="alert">{error}</p>}
      {token && (
        <form className="mt-4" onSubmit={event => submit(event, true)}>
          <button disabled={busy} className="rounded bg-[#176951] px-4 py-2 text-white">Confirm email</button>
        </form>
      )}
      {!verified && (
        <form className="my-4 grid gap-2" onSubmit={event => submit(event, false)}>
          <label htmlFor="resend-email">Email</label>
          <input id="resend-email" type="email" autoComplete="email" required maxLength={254} value={email}
            onChange={event => setEmail(event.target.value)} className="rounded border p-2" />
          <button disabled={busy} className="rounded border p-2">Resend verification email</button>
        </form>
      )}
      <Link className="mt-4 inline-block underline" to="/login">Sign in</Link>
    </section>
  );
}
