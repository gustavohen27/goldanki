"use client";

export default function ConfirmRemoveListingButton() {
  return (
    <button
      className="btn moderation-remove-button"
      type="submit"
      onClick={(event) => {
        if (!window.confirm("Remove this listing from the marketplace? This action can be reversed only by an administrator.")) {
          event.preventDefault();
        }
      }}
    >
      Remove listing
    </button>
  );
}
