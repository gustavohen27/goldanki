"use client";

type Props = {
  label?: string;
  confirmationMessage?: string;
};

export default function ConfirmRemoveListingButton({
  label = "Remove listing",
  confirmationMessage = "Remove this listing from the marketplace? This action can be reversed only by an administrator.",
}: Props) {
  return (
    <button
      className="btn moderation-remove-button"
      type="submit"
      onClick={(event) => {
        if (!window.confirm(confirmationMessage)) {
          event.preventDefault();
        }
      }}
    >
      {label}
    </button>
  );
}
