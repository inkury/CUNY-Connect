/*
  Error banner for forms in CUNY-Connect.
  This file shows a red box with an alert icon and a message, and renders nothing when there is no message.
  Owner: Person 1
*/

/**
 * Renders a red error banner.
 * @param {object} props The component props.
 * @param {string} [props.message] The error text. Nothing is rendered when it is empty.
 * @returns {JSX.Element|null} The banner, or null.
 */

export default function FormError({ message }) {
    if (!message) {
      return null;
    }
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-[10px] border border-red-600 dark:border-red-400 bg-red-50 dark:bg-red-950/75 px-3 py-2.5 text-[13px]/[18px] text-red-700 dark:text-red-400"
      >
        <svg className="mt-px h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v5M12 16.5h.01" />
        </svg>
        {message}
      </p>
    );
  }