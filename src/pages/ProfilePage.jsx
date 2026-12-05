import { Link } from 'react-router-dom';

export default function ProfilePage({ account }) {
  return (
    <section className="mx-auto my-12 w-full max-w-lg rounded-lg border bg-white p-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="mt-3 font-semibold">{account.name}</p>
      <p className="break-all">{account.email}</p>

      <div className="mt-6 grid gap-3 border-t pt-5">
        <h2 className="text-lg font-semibold">Email verification</h2>
        {account.emailVerified ? <p>Email verified.</p> : (
          <Link to={{ pathname: '/verify-email', state: { email: account.email } }} className="w-fit underline">
            Request a verification email
          </Link>
        )}
      </div>
    </section>
  );
}
