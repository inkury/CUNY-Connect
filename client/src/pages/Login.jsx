/*
  Login page for CUNY-Connect, shown at /login.
  This page lets a user log in with their email and password.
  Owner: Person 1
  TODO: Build the email and password form and call login from useAuth. Show an error on bad
  credentials, and redirect to the feed or the page they came from on success.
*/
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const inputClass =
  'mt-1 w-full rounded-[10px] border border-border bg-white px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-50';
const labelClass = 'text-[14px] font-medium text-slate-600';

/**
 * Renders the login form.
 *
 * @returns {JSX.Element} The page heading for now.
 */

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // ProtectedRoute saves the page the user was trying to reach in location.state.from.
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen md:grid md:grid-cols-2">
      <section className="bg-primary px-6 py-8 text-white md:flex md:flex-col md:justify-center md:px-16">
        <p className="font-heading text-[20px] font-extrabold">CUNY Connect</p>
        <h1 className="mt-3 text-white md:mt-6">Find your campus community</h1>
        <p className="mt-3 hidden text-white/80 md:block">
          Discover events and clubs across every CUNY campus, all in one place.
        </p>
      </section>

      <section className="flex items-center justify-center bg-page px-4 py-8 md:px-10">
        <div className="w-full max-w-[420px] rounded-[16px] border border-border bg-white p-6 md:p-8">
          <h2>Welcome back</h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} />
            </div>

            {error && <p role="alert" className="rounded-[10px] bg-red-50 px-3 py-2 text-[14px] text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-[11px] bg-primary py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="mt-6 text-center text-[14px]">
            New here? <Link to="/signup" className="font-medium">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}