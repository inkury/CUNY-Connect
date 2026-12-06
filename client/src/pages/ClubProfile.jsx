/*
  ClubProfile page for CUNY-Connect, shown at /clubs/:id.
  It shows a club's profile, lets signed-in users follow or unfollow it, and lists its upcoming events.
*/
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client.js';
import EventCard from '../components/EventCard.jsx';
import Icon from '../components/Icon.jsx';
import StatusBlock from '../components/StatusBlock.jsx';
import { primaryButtonClass, secondaryButtonClass } from '../components/buttonStyles.js';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Renders gray placeholders shaped like the club hero and event cards while the profile loads.
 *
 * @returns {JSX.Element} The loading placeholder.
 */
function ClubProfileSkeleton() {
  return (
    <div className="-mx-4 -mt-6 motion-safe:animate-pulse md:-mx-8 md:-mt-10" aria-busy="true">
      <p className="sr-only">Loading club...</p>
      <div className="bg-border px-4 py-10 dark:bg-dark-border md:px-8 md:py-12">
        <div className="mx-auto flex max-w-275 items-center gap-5">
          <div className="h-20 w-20 shrink-0 rounded-2xl bg-white/50 dark:bg-dark-surface/50" />
          <div className="flex-1">
            <div className="h-4 w-48 max-w-full rounded bg-white/50 dark:bg-dark-surface/50" />
            <div className="mt-3 h-10 w-96 max-w-full rounded bg-white/50 dark:bg-dark-surface/50" />
            <div className="mt-3 h-4 w-120 max-w-full rounded bg-white/50 dark:bg-dark-surface/50" />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-275 px-4 py-10 md:px-8">
        <div className="h-8 w-40 rounded bg-border dark:bg-dark-border" />
        <div className="mt-3 h-5 max-w-2xl rounded bg-border dark:bg-dark-border" />
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="h-105 rounded-2xl bg-border dark:bg-dark-border" />
          <div className="h-105 rounded-2xl bg-border dark:bg-dark-border" />
        </div>
      </div>
    </div>
  );
}

/**
 * Renders one club's profile and upcoming events.
 *
 * @returns {JSX.Element} The club profile, or a loading, error, or not-found message.
 */
export default function ClubProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading, setUser } = useAuth();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [followBusy, setFollowBusy] = useState(false);
  const [followError, setFollowError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadClub() {
      setLoading(true);
      setError('');
      setFollowError('');
      setClub(null);
      try {
        const response = await api.get(`/clubs/${id}`);
        if (!ignore) {
          if (response.data) {
            setClub(response.data);
          } else {
            setError('Club not found');
          }
        }
      } catch (err) {
        if (!ignore) {
          setClub(null);
          setError(
            err.response?.status === 404
              ? 'Club not found'
              : err.response?.data?.message || "Couldn't load this club. Please try again later.",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadClub();
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const following = Boolean(
    user?.followedClubs?.some((clubId) => String(clubId) === String(id)),
  );

  async function toggleFollow() {
    if (authLoading || followBusy) return;
    if (!user) {
      navigate('/login');
      return;
    }

    setFollowBusy(true);
    setFollowError('');
    try {
      const response = following
        ? await api.delete(`/users/me/following/${id}`)
        : await api.post(`/users/me/following/${id}`);
      setUser((current) =>
        current ? { ...current, followedClubs: response.data.followedClubs } : current,
      );
    } catch (err) {
      setFollowError(
        err.response?.data?.message || `Couldn't ${following ? 'unfollow' : 'follow'} this club. Please try again.`,
      );
    } finally {
      setFollowBusy(false);
    }
  }

  if (loading) return <ClubProfileSkeleton />;

  if (error === 'Club not found') {
    return (
      <StatusBlock
        icon="search"
        title="Club not found"
        message="This club may have been removed, or the link may be wrong."
      >
        <Link to="/" className={primaryButtonClass}>
          Browse events
        </Link>
      </StatusBlock>
    );
  }

  if (error) {
    return (
      <StatusBlock icon="alert-circle" title="Couldn't load this club" message={error}>
        <button type="button" className={primaryButtonClass} onClick={() => setAttempt((count) => count + 1)}>
          Try again
        </button>
        <Link to="/" className={secondaryButtonClass}>
          Browse events
        </Link>
      </StatusBlock>
    );
  }

  if (!club) return null;

  const initials = club.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  const upcomingEvents = club.upcomingEvents ?? [];

  return (
    <div className="-mx-4 -mt-6 md:-mx-8 md:-mt-10">
      <section className="bg-[linear-gradient(120deg,var(--color-primary-dark),var(--color-hero-end))] text-white">
        <div className="mx-auto flex max-w-275 flex-col gap-6 px-4 py-9 md:flex-row md:items-center md:gap-5 md:px-8 md:py-12">
          <div
            className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-primary-50 font-heading text-[28px] font-bold text-primary dark:bg-dark-primary-50 dark:text-dark-link"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-body text-[11px] leading-4 font-extrabold tracking-[1.54px] text-on-brand-muted uppercase">
              Student organization <span aria-hidden="true">·</span> {club.campus}
            </p>
            <h1 className="mt-2 text-[34px] leading-10 tracking-[-0.85px] text-white md:text-[42px] md:leading-12">
              {club.name}
            </h1>
            {club.description && (
              <p className="mt-1 max-w-3xl text-[15px] leading-6 text-on-brand-muted">
                {club.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
            <button
              type="button"
              onClick={toggleFollow}
              disabled={authLoading || followBusy}
              aria-pressed={following}
              className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-white px-4 py-2.5 text-[14px] leading-5 font-bold text-primary shadow-sm transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-dark-surface dark:text-dark-link dark:hover:bg-dark-primary-50"
            >
              <Icon name={following ? 'check' : 'plus'} size={17} />
              {followBusy ? 'Updating...' : following ? 'Unfollow club' : 'Follow club'}
            </button>
            {followError && (
              <p role="alert" className="max-w-64 text-[13px] leading-5 text-white">
                {followError}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-275 px-4 py-8 md:px-8 md:py-10">
        {club.description && (
          <section aria-labelledby="club-about-heading">
            <h2 id="club-about-heading" className="text-[22px] leading-7 tracking-[-0.44px]">
              About the club
            </h2>
            <p className="mt-2 max-w-3xl whitespace-pre-line text-[15px] leading-6.5 text-slate dark:text-dark-slate">
              {club.description}
            </p>
          </section>
        )}

        <section className={club.description ? 'mt-10 md:mt-12' : ''} aria-labelledby="upcoming-events-heading">
          <p className="mb-1 font-body text-[11px] leading-4 font-extrabold tracking-[1.54px] text-primary dark:text-dark-link uppercase">
            Join us next time
          </p>
          <h2 id="upcoming-events-heading" className="text-[28px] leading-9 tracking-[-0.56px] md:text-[30px]">
            Upcoming events
          </h2>
          {upcomingEvents.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 md:gap-6">
              {upcomingEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <StatusBlock
                icon="calendar"
                title="No upcoming events yet"
                message="Check back soon to see what this club is planning."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
