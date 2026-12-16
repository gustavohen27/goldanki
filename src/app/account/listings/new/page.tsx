import BrandLogo from "@/app/components/brand-logo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ListingCreateForm from "./listing-create-form";

type Category = { id: string; name: string; slug: string };

export default async function NewListingPage() {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  if (authError || !authData?.claims?.sub) redirect("/login");
  const { data } = await supabase.from("categories").select("id, name, slug").eq("is_active", true).order("sort_order");
  const categories = (data ?? []) as Category[];

  return (
    <main className="account-page">
      <div className="auth-card listing-form-card">
        <div className="auth-brand-row"><BrandLogo className="auth-brand" /><div className="eyebrow">Seller dashboard</div></div>
        <h1>Create a listing.</h1>
        <p className="auth-intro">Add the essentials now. You can improve your offer as Goldanki grows.</p>
        <ListingCreateForm categories={categories} />
        <Link className="auth-back" href="/account">← Back to dashboard</Link>
      </div>
    </main>
  );
}
