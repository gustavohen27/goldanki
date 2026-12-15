"use client";

import { useState } from "react";
import { deleteListing } from "@/app/account/listings/actions";

export default function ListingActions({ listingId, slug, status }: { listingId: string; slug: string; status: string }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="listing-row-actions">
      {status === "published" && <a className="btn btn-outline" href={"/marketplace/" + slug} target="_blank" rel="noreferrer">View listing ↗</a>}
      <form action={deleteListing} onSubmit={(event) => {
        if (!window.confirm("Permanently remove this listing? This action cannot be undone.")) event.preventDefault();
      }}>
        <input type="hidden" name="listing_id" value={listingId} />
        <button className="listing-delete-button" type="submit">Delete</button>
      </form>
    </div>
  );
}
