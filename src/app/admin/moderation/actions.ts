"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isModerator } from "@/lib/moderation";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

const allowedStatuses = new Set(["open", "reviewing", "resolved", "dismissed"]);

async function requireModerator() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, data.user.id))) redirect("/legal-acceptance?next=%2Fadmin%2Fmoderation");
  if (!isModerator(data.user)) redirect("/account");
  return supabase;
}

export async function updateReportStatus(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  if (!reportId || !allowedStatuses.has(status)) redirect("/admin/moderation?error=invalid");

  const supabase = await requireModerator();
  const { data, error } = await supabase
    .from("listing_reports")
    .update({ status })
    .eq("id", reportId)
    .select("id")
    .maybeSingle();

  if (error || !data) redirect("/admin/moderation?error=update");
  revalidatePath("/admin/moderation");
  redirect("/admin/moderation?updated=1");
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isModerator } from "@/lib/moderation";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

const allowedStatuses = new Set(["open", "reviewing", "resolved", "dismissed"]);
const MAX_ACTIVE_LISTINGS = 3;

async function requireModerator() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, data.user.id))) redirect("/legal-acceptance?next=%2Fadmin%2Fmoderation");
  if (!isModerator(data.user)) redirect("/account");
  return supabase;
}

function revalidateListingPages(sellerId: string, slug: string) {
  revalidatePath("/admin/moderation");
  revalidatePath("/marketplace");
  revalidatePath("/marketplace/" + slug);
  revalidatePath("/account");
  revalidatePath("/sellers/" + sellerId);
}

export async function updateReportStatus(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  if (!reportId || !allowedStatuses.has(status)) redirect("/admin/moderation?error=invalid");

  const supabase = await requireModerator();
  const { data, error } = await supabase
    .from("listing_reports")
    .update({ status })
    .eq("id", reportId)
    .select("id")
    .maybeSingle();

  if (error || !data) redirect("/admin/moderation?error=update");
  revalidatePath("/admin/moderation");
  redirect("/admin/moderation?updated=1");
}

export async function removeReportedListing(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "").trim();
  if (!reportId) redirect("/admin/moderation?error=invalid");

  const supabase = await requireModerator();
  const { data: report, error: reportError } = await supabase
    .from("listing_reports")
    .select("listing_id")
    .eq("id", reportId)
    .maybeSingle();

  if (reportError || !report || !report.listing_id) redirect("/admin/moderation?error=report");

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .update({ status: "removed" })
    .eq("id", report.listing_id)
    .select("id, slug, seller_id")
    .maybeSingle();

  if (listingError || !listing) redirect("/admin/moderation?error=listing");

  // Keep image records and Storage objects so a moderator can restore the listing later.
  const { error: updateError } = await supabase
    .from("listing_reports")
    .update({ status: "resolved" })
    .eq("id", reportId);

  if (updateError) redirect("/admin/moderation?error=update");
  revalidateListingPages(listing.seller_id, listing.slug);
  redirect("/admin/moderation?removed=1");
}

export async function restoreReportedListing(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "").trim();
  if (!reportId) redirect("/admin/moderation?error=invalid");

  const supabase = await requireModerator();
  const { data: report, error: reportError } = await supabase
    .from("listing_reports")
    .select("listing_id")
    .eq("id", reportId)
    .maybeSingle();

  if (reportError || !report || !report.listing_id) redirect("/admin/moderation?error=report");

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, slug, seller_id, status")
    .eq("id", report.listing_id)
    .maybeSingle();

  if (listingError || !listing || listing.status !== "removed") redirect("/admin/moderation?error=listing");

  const { count, error: countError } = await supabase
    .from("listings")
    .select("id", { count: "exact", head: true })
    .eq("seller_id", listing.seller_id)
    .eq("status", "published");

  if (countError) redirect("/admin/moderation?error=restore");
  if ((count ?? 0) >= MAX_ACTIVE_LISTINGS) redirect("/admin/moderation?error=restore_limit");

  const { data: restored, error: restoreError } = await supabase
    .from("listings")
    .update({ status: "published" })
    .eq("id", listing.id)
    .eq("status", "removed")
    .select("id")
    .maybeSingle();

  if (restoreError || !restored) redirect("/admin/moderation?error=restore");

  revalidateListingPages(listing.seller_id, listing.slug);
  redirect("/admin/moderation?restored=1");
}
