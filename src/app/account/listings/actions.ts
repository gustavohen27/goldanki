"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

export async function deleteListing(formData: FormData) {
  const listingId = String(formData.get("listing_id") ?? "").trim();
  if (!listingId || listingId.length > 80) redirect("/account?error=Invalid%20listing");
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, sellerId))) redirect("/legal-acceptance?next=%2Faccount");

  const { data: images, error: imagesError } = await supabase.from("listing_images").select("storage_path").eq("listing_id", listingId).eq("seller_id", sellerId);
  if (imagesError) redirect("/account?error=" + encodeURIComponent("We could not load the listing photos. Please try again."));
  const imagePaths = (images ?? []).map((image) => image.storage_path);
  if (imagePaths.length) {
    const { error: storageError } = await supabase.storage.from("listing-images").remove(imagePaths);
    if (storageError) redirect("/account?error=" + encodeURIComponent("We could not remove the listing photos. Please try again."));
  }
  const { error } = await supabase.from("listings").delete().eq("id", listingId).eq("seller_id", sellerId);
  if (error) redirect("/account?error=" + encodeURIComponent("We couldn't remove this listing. Please try again."));
  redirect("/account?deleted=1");
}
