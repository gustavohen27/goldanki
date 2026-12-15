import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createListing } from "./actions";

type Category = { id: string; name: string };

export default async function NewListingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  if (authError || !authData?.claims?.sub) redirect("/login");
  const { data } = await supabase.from("categories").select("id, name").eq("is_active", true).order("sort_order");
  const categories = (data ?? []) as Category[];

  return (
    <main className="account-page">
      <div className="auth-card listing-form-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
        <div className="eyebrow">Seller dashboard</div><h1>Create a listing.</h1>
        <p className="auth-intro">Add the essentials now. You can improve your offer as Goldanki grows.</p>
        {params.error && <p className="dashboard-alert">{params.error}</p>}
        <form action={createListing} className="auth-form listing-form">
          <label>Listing title<input name="title" required minLength={5} maxLength={100} placeholder="What are you offering?" /></label>
          <label>Category<select name="category_id" required defaultValue=""><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label>Offer type<select name="kind" required defaultValue="product"><option value="product">Product</option><option value="service">Service</option></select></label>
          <label>Product format<select name="product_format" defaultValue="physical"><option value="physical">Physical</option><option value="digital">Digital</option></select><small>For services, this field is ignored.</small></label>
          <label>Condition<select name="condition" defaultValue="new"><option value="new">New</option><option value="used">Used</option></select><small>For services, this field is ignored.</small></label>
          <label>Price (BRL)<input name="price" type="number" min="0" step="0.01" placeholder="Leave blank for contact price" /></label>
          <label>Description<textarea name="description" required minLength={20} maxLength={10000} rows={6} placeholder="Describe your product or service in at least 20 characters." /></label>
          <fieldset className="payment-fieldset"><legend>Accepted payment methods</legend><label><input type="checkbox" name="payment_methods" value="bitcoin" /> Bitcoin</label><label><input type="checkbox" name="payment_methods" value="pix" defaultChecked /> Pix</label><label><input type="checkbox" name="payment_methods" value="bank_transfer" /> Bank transfer</label><label><input type="checkbox" name="payment_methods" value="cash" /> Cash</label><label><input type="checkbox" name="payment_methods" value="other" /> Other</label></fieldset>
          <p className="listing-form-note">Publishing is free. Each seller can have up to five active listings. Buyers and sellers arrange payment directly; Goldanki does not process or hold payments.</p>
          <button className="btn auth-submit" type="submit">Publish listing <span aria-hidden="true">↗</span></button>
        </form>
        <Link className="auth-back" href="/account">← Back to dashboard</Link>
      </div>
    </main>
  );
}
