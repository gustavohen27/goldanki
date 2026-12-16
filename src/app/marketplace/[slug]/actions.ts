"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

const allowedReasons = new Set([
  "Fraud or scam",
  "Prohibited or illegal item",
  "Misleading information",
  "Duplicate listing",
  "Other",
]);

export async function reportListing(formData: FormData) {
  const slug = String(formData.get("slug") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  const details = String(formData.get("details") ?? "").trim().slice(0, 1000);

  if (!slug || !allowedReasons.has(reason)) {
    redirect("/marketplace");
  }

  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const reporterId = authData?.claims?.sub;

  if (typeof reporterId !== "string") {
    redirect("/login");
  }
  if (!(await hasCurrentLegalAcceptance(supabase, reporterId))) redirect("/legal-acceptance?next=%2Fmarketplace");

  const { data: listing } = await supabase
    .from("listings")
    .select("id, seller_id, status")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!listing || listing.seller_id === reporterId) {
    redirect(`/marketplace/${encodeURIComponent(slug)}?report_error=unavailable`);
  }

  const { error } = await supabase.from("listing_reports").insert({
    reporter_id: reporterId,
    listing_id: listing.id,
    reason,
    details: details || null,
  });

  if (error?.code === "23505") {
    redirect(`/marketplace/${encodeURIComponent(slug)}?report_error=duplicate`);
  }
  if (error) {
    redirect(`/marketplace/${encodeURIComponent(slug)}?report_error=failed`);
  }

  redirect(`/marketplace/${encodeURIComponent(slug)}?reported=1`);
}
