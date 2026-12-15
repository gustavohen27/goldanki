"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SavedListingButton({
  listingId,
  initialSaved = false,
}: {
  listingId: string;
  initialSaved?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function toggleSaved() {
    if (busy) return;
    setBusy(true);
    const supabase = createClient();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      router.push("/login?next=" + encodeURIComponent(window.location.pathname));
      setBusy(false);
      return;
    }

    if (saved) {
      const { error } = await supabase
        .from("saved_listings")
        .delete()
        .eq("listing_id", listingId)
        .eq("user_id", authData.user.id);
      if (!error) setSaved(false);
    } else {
      const { error } = await supabase.from("saved_listings").insert({
        listing_id: listingId,
        user_id: authData.user.id,
      });
      if (!error) setSaved(true);
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      className={saved ? "saved-listing-button is-saved" : "saved-listing-button"}
      type="button"
      aria-label={saved ? "Remove from favorites" : "Save to favorites"}
      aria-pressed={saved}
      title={saved ? "Remove from favorites" : "Save to favorites"}
      disabled={busy}
      onClick={toggleSaved}
    >
      <span aria-hidden="true">{saved ? "♥" : "♡"}</span>
    </button>
  );
}
