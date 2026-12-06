/*
  Profile page for CUNY-Connect, shown at /profile.
  This page shows the logged-in user's account info and lets them edit it.
  Owner: Person 1
*/

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CAMPUSES } from '../constants.js';
import api from '../api/client.js';
import FormError from '../components/FormError.jsx';

const inputClass =
  'mt-1.5 h-[42px] w-full rounded-[10px] border border-border dark:border-dark-border bg-white dark:bg-dark-surface px-3.5 text-[15px] text-ink dark:text-dark-ink focus:border-primary dark:focus:border-dark-link focus:outline-none focus:ring-2 focus:ring-primary-50 dark:focus:ring-dark-primary-50';
const labelClass = 'text-[13px] font-bold text-slate-600 dark:text-dark-slate-600';

/**
 * Renders the logged-in user's profile.
 *
 * @returns {JSX.Element} The page heading for now.
 */

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name || '');
  const [campus, setCampus] = useState(user.campus || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.patch('/users/me', { name: name.trim(), campus });
      setUser(res.data.user);
      setMessage('Your changes have been saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
    navigate('/');
    logout();
  }

  // Layout already provides the <main> and the page width, so this is a plain div.
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary dark:text-dark-link">Account settings</p>
      <h1 className="mt-2 text-[26px]/[32px] tracking-tight md:text-[34px]/[40px]">Your profile</h1>
      <p className="mt-2 text-[15px]/[22px] text-slate dark:text-dark-slate">Keep your campus details up to date.</p>

      <div className="mt-6 flex gap-5 rounded-[16px] border border-border dark:border-dark-border bg-white dark:bg-dark-surface p-5 md:p-6">
        {/* The avatar circle sits beside the form on wider screens and is hidden on phones to save room. */}
        <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-50 dark:bg-dark-primary-50 text-primary dark:text-dark-link sm:grid" aria-hidden="true">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </span>

        <form onSubmit={handleSubmit} className="min-w-0 flex-1 space-y-4">
          <FormError message={error} />

          <div>
            <label htmlFor="name" className={labelClass}>Full name</label>
            <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>Email</label>
            <input id="email" type="email" value={user.email} readOnly className={`${inputClass} bg-page text-slate`} />
          </div>

          <div>
            <label htmlFor="campus" className={labelClass}>Home campus</label>
            <select id="campus" value={campus} onChange={(e) => setCampus(e.target.value)} className={inputClass}>
              <option value="">Select your campus</option>
              {CAMPUSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {message && (
            <p role="status" className="rounded-[10px] bg-success-50 dark:bg-dark-success-50 px-3 py-2.5 text-[13px] text-success dark:text-dark-success">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="h-[42px] cursor-pointer rounded-[10px] bg-primary dark:bg-dark-primary px-5 text-[15px] font-bold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary-dark dark:hover:bg-dark-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>

          <div>
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer text-[13px] font-bold text-primary dark:text-dark-link transition-colors hover:text-primary-dark dark:hover:text-dark-ink"
            >
              Sign out →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}