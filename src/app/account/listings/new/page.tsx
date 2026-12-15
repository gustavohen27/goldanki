import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createListing } from "./actions";
import ListingTypeFields from "./listing-type-fields";

type Category = { id: string; name: string; slug: string };

export default async function NewListingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  if (authError || !authData?.claims?.sub) redirect("/login");
  const { data } = await supabase.from("categories").select("id, name, slug").eq("is_active", true).order("sort_order");
  const categories = (data ?? []) as Category[];

  return (
    <main className="account-page">
      <div className="auth-card listing-form-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
        <div className="eyebrow">Seller dashboard</div><h1>Create a listing.</h1>
        <p className="auth-intro">Add the essentials now. You can improve your offer as Goldanki grows.</p>
        {params.error && <p className="dashboard-alert">{params.error}</p>}
        <form action={createListing} className="auth-form listing-form">
          <ListingTypeFields categories={categories}>
            <label>Listing title<input name="title" required minLength={5} maxLength={100} placeholder="Give your listing a clear title" /></label>
          </ListingTypeFields>
          <label>Price (BRL)<input name="price" type="number" min="0" step="0.01" placeholder="Leave blank for contact price" /></label>
          <section className="listing-location-fields"><div><h2>Listing location</h2><p className="listing-form-note">Help nearby buyers find your offer. You can leave these fields blank for fully digital products or remote services.</p></div><div className="settings-location-grid"><label>City<input name="city" maxLength={80} placeholder="e.g. Indaiatuba" /></label><label>State / Region<input name="state" maxLength={80} placeholder="e.g. São Paulo" /></label></div></section>
          <label>Description<textarea name="description" required minLength={20} maxLength={10000} rows={6} placeholder="Describe your product or service in at least 20 characters." /></label>
          <fieldset className="payment-fieldset"><legend>Accepted payment methods</legend><label><input type="checkbox" name="payment_methods" value="bitcoin" /> Bitcoin</label><label><input type="checkbox" name="payment_methods" value="pix" defaultChecked /> Pix</label><label><input type="checkbox" name="payment_methods" value="bank_transfer" /> Bank transfer</label><label><input type="checkbox" name="payment_methods" value="cash" /> Cash</label><label><input type="checkbox" name="payment_methods" value="other" /> Other</label></fieldset>
          <label className="bitcoin-listing-toggle"><input type="checkbox" name="show_bitcoin_wallet" /> Show my saved Bitcoin address on this listing <small>Set your address in Seller settings first. It will only appear here if Bitcoin is accepted.</small></label>
          <p className="listing-form-note">Publishing is free. Each seller can have up to five active listings. Buyers and sellers arrange payment directly; Goldanki does not process or hold payments.</p>
          <button className="btn auth-submit" type="submit">Publish listing <span aria-hidden="true">↗</span></button>
        </form>
        <Link className="auth-back" href="/account">← Back to dashboard</Link>
      </div>
    </main>
  );
}
