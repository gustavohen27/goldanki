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
    .select("id")
    .maybeSingle();

  if (listingError || !listing) redirect("/admin/moderation?error=listing");

  const { data: imageRows, error: imageRowsError } = await supabase.from("listing_images").select("storage_path").eq("listing_id", report.listing_id);
  if (imageRowsError) {
    redirect("/admin/moderation?error=" + encodeURIComponent("The listing was removed, but its photos could not be loaded for cleanup. Please retry."));
  }
  const imagePaths = (imageRows ?? []).map((image) => image.storage_path);
  if (imagePaths.length) {
    const { error: storageError } = await supabase.storage.from("listing-images").remove(imagePaths);
    if (storageError) {
      redirect("/admin/moderation?error=" + encodeURIComponent("The listing was removed, but its photos could not be deleted. Please retry the cleanup."));
    }
    const { error: imageRowsError } = await supabase.from("listing_images").delete().eq("listing_id", report.listing_id);
    if (imageRowsError) {
      redirect("/admin/moderation?error=" + encodeURIComponent("The listing was removed, but its photo records could not be cleaned up. Please retry."));
    }
  }

  const { error: updateError } = await supabase
    .from("listing_reports")
    .update({ status: "resolved" })
    .eq("id", reportId);

  if (updateError) redirect("/admin/moderation?error=update");
  revalidatePath("/admin/moderation");
  revalidatePath("/marketplace");
  revalidatePath("/account");
  redirect("/admin/moderation?removed=1");
}
