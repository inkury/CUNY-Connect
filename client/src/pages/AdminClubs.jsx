/*
  AdminClubs page for CUNY-Connect, shown at /admin.
  Admins review requested clubs and approve them for the public site.
*/
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import StatusBlock from '../components/StatusBlock.jsx';
import { primaryButtonClass } from '../components/buttonStyles.js';

/**
 * Renders the list of clubs waiting for approval.
 *
 * @returns {JSX.Element} The pending clubs card, or a loading, error, or empty state.
 */
export default function AdminClubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [approvingClubId, setApprovingClubId] = useState('');
  const [approvalErrors, setApprovalErrors] = useState({});

  useEffect(() => {
    let ignore = false;

    async function loadPendingClubs() {
      setLoading(true);
      setLoadError('');
      try {
        const response = await api.get('/admin/clubs/pending');
        if (!ignore) {
          setClubs(Array.isArray(response.data) ? response.data : []);
        }
      } catch (error) {
        if (!ignore) {
          setClubs([]);
          setLoadError(
            error.response?.data?.message || "Couldn't load pending clubs. Please try again.",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPendingClubs();
    return () => {
      ignore = true;
    };
  }, [attempt]);

  async function approveClub(clubId) {
    if (approvingClubId) return;

    setApprovingClubId(clubId);
    setApprovalErrors((current) => ({ ...current, [clubId]: '' }));
    try {
      await api.patch(`/admin/clubs/${clubId}/approve`);
      setClubs((current) => current.filter((club) => String(club._id) !== String(clubId)));
    } catch (error) {
      setApprovalErrors((current) => ({
        ...current,
        [clubId]: error.response?.data?.message || "Couldn't approve this club. Please try again.",
      }));
    } finally {
      setApprovingClubId('');
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="mb-1 font-body text-[11px] leading-4 font-extrabold tracking-[1.54px] text-primary uppercase dark:text-dark-link">
          Administration
        </p>
        <h1 className="text-ink dark:text-dark-ink">Club approvals</h1>
        <p className="mt-2 text-slate dark:text-dark-slate">
          Review club requests and approve organizations to make them visible to students.
        </p>
      </header>

      {loading ? (
        <StatusBlock icon="users" title="Loading pending clubs" message="Please wait while requests are loaded." />
      ) : loadError ? (
        <StatusBlock icon="alert-circle" title="Couldn't load pending clubs" message={loadError}>
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => setAttempt((count) => count + 1)}
          >
            Try again
          </button>
        </StatusBlock>
      ) : clubs.length === 0 ? (
        <StatusBlock icon="check" title="You're all caught up" message="There are no club requests waiting for approval." />
      ) : (
        <section
          aria-labelledby="pending-clubs-heading"
          className="overflow-hidden rounded-2xl border border-border bg-white dark:border-dark-border dark:bg-dark-surface"
        >
          <div className="flex items-center justify-between gap-3 px-6 py-5.5">
            <h2 id="pending-clubs-heading" className="text-[20px] leading-6 tracking-[-0.2px]">
              Pending clubs
            </h2>
            <p className="text-right text-[14px] leading-5 text-slate dark:text-dark-slate">
              {clubs.length} pending {clubs.length === 1 ? 'club' : 'clubs'}
            </p>
          </div>

          <ul>
            {clubs.map((club) => (
              <li key={club._id} className="flex items-center gap-4 border-t border-border px-6 py-4.5 dark:border-dark-border">
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] leading-5 font-bold">{club.name}</h3>
                  <p className="mt-1 text-[12px] leading-4 text-slate dark:text-dark-slate">{club.campus}</p>
                  {club.description && (
                    <p className="mt-2 whitespace-pre-line text-[14px] leading-5 text-slate dark:text-dark-slate">
                      {club.description}
                    </p>
                  )}
                  {approvalErrors[club._id] && (
                    <p role="alert" className="mt-2 text-[13px] leading-5 text-red-700 dark:text-red-400">
                      {approvalErrors[club._id]}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className={`${primaryButtonClass} shrink-0 px-3 py-2 text-[13px] leading-5`}
                  onClick={() => approveClub(club._id)}
                  disabled={Boolean(approvingClubId)}
                >
                  {approvingClubId === club._id ? 'Approving...' : 'Approve'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
