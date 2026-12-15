"use client";

import { deleteListing } from "@/app/account/listings/actions";

export default function OwnerListingMenu({ listingId, slug }: { listingId: string; slug: string }) {
  return (
    <details className="owner-listing-menu">
      <summary aria-label="Listing options" title="Listing options">⋯</summary>
      <div className="owner-listing-menu-popover">
        <a href={"/marketplace/" + slug}>View listing</a>
        <a href="/account">Manage my listings</a>
        <form action={deleteListing} onSubmit={(event) => {
          if (!window.confirm("Permanently remove this listing? This action cannot be undone.")) event.preventDefault();
        }}>
          <input type="hidden" name="listing_id" value={listingId} />
          <button type="submit">Remove listing</button>
        </form>
      </div>
    </details>
  );
}
