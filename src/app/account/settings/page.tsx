import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function SellerSettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== "string") redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("username").eq("id", userId).maybeSingle();
  if (!profile?.username) redirect("/account");
  redirect("/sellers/" + profile.username + "?edit=1");
}
