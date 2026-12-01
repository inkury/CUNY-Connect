/*
  Profile page for CUNY-Connect, shown at /profile.
  This page shows the logged-in user's account info and lets them edit it.
  Owner: Person 1
  TODO: Show the user's name, email, campus, and role, add an edit form that calls PATCH
  /users/me, and show success and error messages.
*/

import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { CAMPUSES } from '../constants.js';
import api from '../api/client.js';

const inputClass = 'mt-1 w-full rounded-[10px] border border-border bg-white px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-50';
const labelClass = 'text-[14px] font-medium text-slate-600';

/**
 * Renders the logged-in user's profile.
 *
 * @returns {JSX.Element} The page heading for now.
 */

export default function Profile() {
  const { user, setUser } = useAuth();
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

  return (
    <main className="mx-auto w-full max-w-[560px] px-4 py-8 md:py-12">
      <h1>Your profile</h1>
      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-[16px] border border-border bg-white p-6 md:p-8"
      >
        <div>
          <label htmlFor="name" className={labelClass}>Name</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" type="email" value={user.email} readOnly className={`${inputClass} bg-page text-slate`} />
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

        {error && <p role="alert" className="rounded-[10px] bg-red-50 px-3 py-2 text-[14px] text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-[10px] bg-success-50 px-3 py-2 text-[14px] text-success">{message}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-[11px] bg-primary py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </main>
  );
}