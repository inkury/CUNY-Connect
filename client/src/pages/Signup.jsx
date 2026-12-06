/*
  Signup page for CUNY-Connect, shown at /signup.
  This page lets a new user create an account.
  Owner: Person 1
*/
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CAMPUSES } from '../constants.js';
import AuthLayout from '../components/AuthLayout.jsx';
import FormError from '../components/FormError.jsx';

const inputClass =
  'mt-1.5 h-[42px] w-full rounded-[10px] border border-border dark:border-dark-border bg-white dark:bg-dark-surface px-3.5 text-[15px] text-ink dark:text-dark-ink placeholder:text-slate/70 dark:placeholder:text-dark-slate/70 focus:border-primary dark:focus:border-dark-link focus:outline-none focus:ring-2 focus:ring-primary-50 dark:focus:ring-dark-primary-50';
const labelClass = 'text-[13px] font-bold text-slate-600 dark:text-dark-slate-600';
const buttonClass =
  'h-[42px] w-full cursor-pointer rounded-[10px] bg-primary dark:bg-dark-primary text-[15px] font-bold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary-dark dark:hover:bg-dark-primary/90 disabled:cursor-not-allowed disabled:opacity-60';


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
  const [password, setPassword] = useState('');
  const [campus, setCampus] = useState('');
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
    <AuthLayout
      eyebrow="Join CUNY Connect"
      title="Create your account"
      subtitle="Use your CUNY email so we can verify you're a student."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormError message={error} />

        <div>
          <label htmlFor="name" className={labelClass}>Full name</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Morales" className={inputClass} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>CUNY email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@myhunter.cuny.edu" className={inputClass} />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className={inputClass} />
        </div>

        <div>
          <label htmlFor="campus" className={labelClass}>Home college</label>
          <select id="campus" value={campus} onChange={(e) => setCampus(e.target.value)} className={inputClass}>
            <option value="">Select your college</option>
            {CAMPUSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={submitting} className={buttonClass}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px]">
        Already have an account? <Link to="/login" className="font-bold">Sign in</Link>
      </p>
    </AuthLayout>
  );
}