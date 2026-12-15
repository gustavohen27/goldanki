"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function deleteListing(formData: FormData) {
  const listingId = String(formData.get("listing_id") ?? "").trim();
  if (!listingId || listingId.length > 80) redirect("/account?error=Invalid%20listing");
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");

  const { error } = await supabase.from("listings").delete().eq("id", listingId).eq("seller_id", sellerId);
  if (error) redirect("/account?error=" + encodeURIComponent("We couldn't remove this listing. Please try again."));
  redirect("/account?deleted=1");
}
