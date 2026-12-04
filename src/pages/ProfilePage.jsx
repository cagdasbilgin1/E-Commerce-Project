import { Link, useLocation } from 'react-router-dom';

export default function ProfilePage({ account, workintechAccount }) {
  const { state } = useLocation();

  return (
    <section className="mx-auto my-12 w-full max-w-lg rounded-lg border bg-white p-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="mt-3 font-semibold">{account.name}</p>
      <p className="break-all">{account.email}</p>

      <div className="mt-6 grid gap-3 border-t pt-5">
        <h2 className="text-lg font-semibold">Workintech activation email</h2>
        {state?.workintechSignupRequested && <p role="status">
          Workintech accepted the registration request. Check the inbox and spam folder for the activation email.
        </p>}
        {workintechAccount.email && <p>Connected for orders as {workintechAccount.email}.</p>}
        <p className="text-sm text-gray-700">
          You can request an activation email when creating a Workintech account. Resending an email for
          an existing Workintech account is unavailable here.
        </p>
        <Link to="/profile/workintech-signup" className="w-fit rounded bg-[#176951] px-4 py-2 text-white">
          Create a Workintech account
        </Link>
        <Link to={{ pathname: '/workintech-login', state: { from: { pathname: '/profile' } } }} className="w-fit underline">
          Sign in with an existing Workintech account
        </Link>
      </div>
    </section>
  );
}
