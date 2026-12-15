"use client";

import { useState } from "react";
import { deleteListing } from "@/app/account/listings/actions";
import { reportListing } from "@/app/marketplace/[slug]/actions";

export default function OwnerListingMenu({
  listingId,
  slug,
  isOwner,
  isAuthenticated,
}: {
  listingId: string;
  slug: string;
  isOwner: boolean;
  isAuthenticated: boolean;
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  async function shareListing() {
    const url = window.location.origin + "/marketplace/" + slug;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Goldanki listing", url });
      } else {
        await navigator.clipboard.writeText(url);
        setShareMessage("Link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        setShareMessage("Link copied.");
      } catch {
        setShareMessage("Could not copy the link. Please copy it from the address bar.");
      }
    }
  }

  return (
    <>
      <details className="owner-listing-menu">
        <summary aria-label="Listing options" title="Listing options">⋯</summary>
        <div className="owner-listing-menu-popover">
          <a href={"/marketplace/" + slug}>View listing</a>
          <button type="button" onClick={shareListing}>Share listing</button>
          {shareMessage && <span className="listing-share-feedback" role="status">{shareMessage}</span>}
          {isOwner ? (
            <>
              <a href={"/account/listings/" + listingId + "/edit"}>Edit listing</a>
              <a href="/account">Manage my listings</a>
              <form action={deleteListing} onSubmit={(event) => {
                if (!window.confirm("Permanently remove this listing? This action cannot be undone.")) event.preventDefault();
              }}>
                <input type="hidden" name="listing_id" value={listingId} />
                <button type="submit">Remove listing</button>
              </form>
            </>
          ) : isAuthenticated ? (
            <button type="button" onClick={() => setReportOpen(true)}>Report listing</button>
          ) : (
            <a href="/signup">Sign in to report</a>
          )}
        </div>
      </details>

      {reportOpen && (
        <div className="listing-report-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setReportOpen(false);
        }}>
          <section className="listing-report-dialog" role="dialog" aria-modal="true" aria-labelledby="listing-report-title">
            <button className="listing-report-close" type="button" aria-label="Close report form" onClick={() => setReportOpen(false)}>×</button>
            <h2 id="listing-report-title">Report this listing</h2>
            <p>Tell us why this listing should be reviewed. Your report is private.</p>
            <form action={reportListing} className="listing-report-form">
              <input type="hidden" name="slug" value={slug} />
              <label htmlFor={"report-reason-" + listingId}>Reason</label>
              <select id={"report-reason-" + listingId} name="reason" required defaultValue="">
                <option value="" disabled>Select a reason</option>
                <option>Fraud or scam</option>
                <option>Prohibited or illegal item</option>
                <option>Misleading information</option>
                <option>Duplicate listing</option>
                <option>Other</option>
              </select>
              <label htmlFor={"report-details-" + listingId}>Additional details (optional)</label>
              <textarea id={"report-details-" + listingId} name="details" rows={4} maxLength={1000} placeholder="Share relevant details..." />
              <button className="btn btn-outline" type="submit">Submit report</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
