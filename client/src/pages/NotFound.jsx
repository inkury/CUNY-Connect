/*
  NotFound page for CUNY-Connect, shown at *.
  This page is shown for any URL that does not match a route.
  Owner: Person 1
  TODO: Show a friendly 404 message and a link back to the feed.
*/
import { Link } from 'react-router-dom';

/**
 * Renders the 404 message.
 *
 * @returns {JSX.Element} The page heading for now.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-[560px] flex-col items-center justify-center px-4 text-center">
      <h1>Page not found</h1>
      <p className="mt-3">The page you're looking for doesn't exist or has moved.</p>
      <Link
        to="/"
        className="mt-6 rounded-[11px] bg-primary px-5 py-3 font-bold text-white hover:bg-primary-dark hover:text-white"
      >
        Back to the feed
      </Link>
    </main>
  );
}
