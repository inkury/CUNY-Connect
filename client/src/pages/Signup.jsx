/*
  Signup page for CUNY-Connect, shown at /signup.
  This page lets a new user create an account.
  Owner: Person 1
  TODO: Build the form with name, email, a campus dropdown, and password. Check required fields,
  password length, and a matching confirmation, then call signup from useAuth and redirect on
  success.
*/
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CAMPUSES } from '../constants.js';

const inputClass =
  'mt-1 w-full rounded-[10px] border border-border bg-white px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-50';
const labelClass = 'text-[14px] font-medium text-slate-600';

/**
 * Renders the signup form.
 *
 * @returns {JSX.Element} The page heading for now.
 */

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [campus, setCampus] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !campus || !password) {
      setError('Please fill in every field.');
      return;
    }
    // The server requires at least 8 characters, so check the same rule here.
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), campus, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen md:grid md:grid-cols-2">
      <section className="bg-primary px-6 py-8 text-white md:flex md:flex-col md:justify-center md:px-16">
        <p className="font-heading text-[20px] font-extrabold">CUNY Connect</p>
        <h1 className="mt-3 text-white md:mt-6">Join your campus community</h1>
        <p className="mt-3 hidden text-white/80 md:block">
          Create an account to save events and follow the clubs you care about.
        </p>
      </section>

      <section className="flex items-center justify-center bg-page px-4 py-8 md:px-10">
        <div className="w-full max-w-[420px] rounded-[16px] border border-border bg-white p-6 md:p-8">
          <h2>Create your account</h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className={labelClass}>Name</label>
              <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label htmlFor="campus" className={labelClass}>Campus</label>
              <select id="campus" value={campus} onChange={(e) => setCampus(e.target.value)} className={inputClass}>
                <option value="">Select your campus</option>
                {CAMPUSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label htmlFor="confirm" className={labelClass}>Confirm password</label>
              <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
            </div>

            {error && <p role="alert" className="rounded-[10px] bg-red-50 px-3 py-2 text-[14px] text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-[11px] bg-primary py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Sign up'}
            </button>
          </form>
          <p className="mt-6 text-center text-[14px]">
            Already have an account? <Link to="/login" className="font-medium">Log in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}