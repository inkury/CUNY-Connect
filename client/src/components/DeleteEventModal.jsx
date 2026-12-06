/*
  Delete event popup for CUNY-Connect.
  This file has the popup that asks an officer to confirm deleting an event, with how many students RSVP'd to it.
  The officer dashboard and the edit event page both use it, so deleting looks the same from either place.
  Owner: Person 4
  TODO: Nothing for now.
*/
import { useEffect } from "react";
import Icon from "./Icon.jsx";
import { dangerButtonClass, secondaryButtonClass } from "./buttonStyles.js";

/**
 * Builds the line that tells the officer who will be affected by the delete.
 *
 * @param {number} count How many students RSVP'd to the event.
 * @returns {string} The message, matching the Figma frame 17 Delete event.
 */
function getRsvpMessage(count) {
  if (count === 0) return "No one has RSVP’d yet. This can’t be undone.";
  if (count === 1) return "1 student has RSVP’d, and it will disappear from their dashboard. This can’t be undone.";
  return `${count} students have RSVP’d, and it will disappear from their dashboards. This can’t be undone.`;
}

/**
 * Renders the popup that asks the officer to confirm deleting an event.
 *
 * @param {object} props The component props.
 * @param {object} props.event The event that would be deleted, with its rsvpCount from GET /users/me/clubs.
 * @param {boolean} props.deleting Whether the delete request is still running.
 * @param {string} props.error A message to show if the delete failed.
 * @param {function} props.onCancel Called when the officer backs out.
 * @param {function} props.onConfirm Called when the officer confirms.
 * @returns {JSX.Element} The confirm popup.
 */
export default function DeleteEventModal({ event, deleting, error, onCancel, onConfirm }) {
  // Pressing Escape closes the popup, which is what people expect from any popup.
  useEffect(() => {
    function handleKey(keyEvent) {
      if (keyEvent.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 dark:bg-black/60 px-4" onClick={onCancel}>
      {/* Clicks inside the card stop here, so only a click on the dark background closes the popup. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-dark-surface dark:border dark:border-dark-border p-6 shadow-[0_20px_50px_rgba(23,32,51,0.25)]"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <span className="grid h-10 w-10 place-items-center rounded-full bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400">
          <Icon name="trash" size={20} />
        </span>
        <h2 id="delete-title" className="mt-4 text-[22px] leading-7">
          Delete “{event.title}”?
        </h2>
        <p className="mt-2 text-[14px] leading-6">{getRsvpMessage(event.rsvpCount ?? 0)}</p>
        {error && (
          <p role="alert" className="mt-3 rounded-[10px] bg-red-50 dark:bg-red-950/50 px-3 py-2 text-[14px] leading-5 text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={secondaryButtonClass} onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className={dangerButtonClass} onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete event"}
          </button>
        </div>
      </div>
    </div>
  );
}
