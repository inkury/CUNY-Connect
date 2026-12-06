/*
  Login page for CUNY-Connect, shown at /login.
  This page lets a user log in with their email and password.
  Owner: Person 1
*/
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import FormError from '../components/FormError.jsx';

const inputClass =
  'mt-1.5 h-[42px] w-full rounded-[10px] border border-border dark:border-dark-border bg-white dark:bg-dark-surface px-3.5 text-[15px] text-ink dark:text-dark-ink placeholder:text-slate/70 dark:placeholder:text-dark-slate/70 focus:border-primary dark:focus:border-dark-link focus:outline-none focus:ring-2 focus:ring-primary-50 dark:focus:ring-dark-primary-50';
const labelClass = 'text-[13px] font-bold text-slate-600 dark:text-dark-slate-600';
const buttonClass =
  'h-[42px] w-full cursor-pointer rounded-[10px] bg-primary dark:bg-dark-primary text-[15px] font-bold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary-dark dark:hover:bg-dark-primary/90 disabled:cursor-not-allowed disabled:opacity-60';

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
      if (err.response?.status === 401) {
        // The server says the same thing for a wrong email and a wrong password, so this does too.
        setError("We couldn't sign you in. Check your email and password.");
      } else {
        setError(err.response?.data?.message || 'Could not sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to continue"
      subtitle="Sign in to RSVP, save events, and follow clubs."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormError message={error} />

        <div>
          <label htmlFor="email" className={labelClass}>Username (CUNY email)</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@myhunter.cuny.edu"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            aria-invalid={Boolean(error)}
            className={`${inputClass} ${error ? 'border-red-600 dark:border-red-400' : ''}`}
          />
        </div>

        <button type="submit" disabled={submitting} className={buttonClass}>
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px]">
        New to CUNY Connect? <Link to="/signup" className="font-bold">Create an account</Link>
      </p>
    </AuthLayout>
  );
}