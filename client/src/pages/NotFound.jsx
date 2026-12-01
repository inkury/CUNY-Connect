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
    <div className="mx-auto flex min-h-[40vh] max-w-[560px] flex-col items-center justify-center text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Error 404</p>
      <h1 className="mt-2">Page not found</h1>
      <p className="mt-3 text-[15px]/[22px]">The page you're looking for doesn't exist or has moved.</p>
      <Link
        to="/"
        className="mt-6 flex h-[42px] items-center rounded-[10px] bg-primary px-5 text-[15px] font-bold text-white shadow-md shadow-primary/25 hover:bg-primary-dark hover:text-white"
      >
        Back to the feed
      </Link>
    </div>
  );
}
