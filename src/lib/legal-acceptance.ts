import type { SupabaseClient } from "@supabase/supabase-js";

export const TERMS_VERSION = "2026-12-15";
export const PRIVACY_VERSION = "2026-12-15";

export async function hasCurrentLegalAcceptance(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("legal_acceptances")
    .select("user_id")
    .eq("user_id", userId)
    .eq("terms_version", TERMS_VERSION)
    .eq("privacy_version", PRIVACY_VERSION)
    .maybeSingle();

  return !error && Boolean(data);
}

export async function recordLegalAcceptance(
  supabase: SupabaseClient,
  userId: string
) {
  const { error } = await supabase.from("legal_acceptances").insert({
    user_id: userId,
    terms_version: TERMS_VERSION,
    privacy_version: PRIVACY_VERSION
  });

  if (error?.code === "23505") {
    return { error: null };
  }

  return { error };
}
