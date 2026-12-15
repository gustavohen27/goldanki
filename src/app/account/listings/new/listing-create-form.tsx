"use client";

import { useActionState, useState } from "react";
import { createListing } from "./actions";
import ListingTypeFields from "./listing-type-fields";

type Category = { id: string; name: string; slug: string };
type ActionState = { error: string } | null;
const initialState: ActionState = null;

export default function ListingCreateForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [currency, setCurrency] = useState("BRL");
  return (
    <form action={formAction} className="auth-form listing-form">
      {state?.error && <p className="dashboard-alert" role="alert">{state.error}</p>}
      <ListingTypeFields categories={categories}>
        <label>Listing title<input name="title" required minLength={5} maxLength={100} placeholder="Give your listing a clear title" /></label>
      </ListingTypeFields>
      <div className="listing-price-currency-grid">
        <label>Currency<select name="currency" value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="BRL">BRL — Brazilian real</option><option value="USD">USD — US dollar</option><option value="EUR">EUR — Euro</option><option value="BTC">BTC — Bitcoin</option></select></label>
        <label>Price<input name="price" type="number" min="0" step={currency === "BTC" ? "0.00000001" : "0.01"} placeholder="Leave blank for contact price" /></label>
      </div>
      <section className="listing-location-fields"><div><h2>Listing location</h2><p className="listing-form-note">Help nearby buyers find your offer. You can leave these fields blank for fully digital products or remote services.</p></div><div className="settings-location-grid"><label>City<input name="city" maxLength={80} placeholder="e.g. Your city" /></label><label>State / Region<input name="state" maxLength={80} placeholder="e.g. Your state or region" /></label></div></section>
      <label>Description<textarea name="description" required minLength={20} maxLength={10000} rows={6} placeholder="Describe your product or service in at least 20 characters." /></label>
      <fieldset className="payment-fieldset"><legend>Accepted payment methods</legend><label><input type="checkbox" name="payment_methods" value="bitcoin" /> Bitcoin</label><label><input type="checkbox" name="payment_methods" value="pix" defaultChecked /> Pix</label><label><input type="checkbox" name="payment_methods" value="bank_transfer" /> Bank transfer</label><label><input type="checkbox" name="payment_methods" value="cash" /> Cash</label><label><input type="checkbox" name="payment_methods" value="other" /> Other</label></fieldset>
      <label className="bitcoin-listing-toggle"><input type="checkbox" name="show_bitcoin_wallet" /> Show my saved Bitcoin address on this listing <small>Set your address in Seller settings first. It will only appear here if Bitcoin is accepted.</small></label>
      <p className="listing-form-note">Publishing is free. Each seller can have up to five active listings. Buyers and sellers arrange payment directly; Goldanki does not process or hold payments.</p>
      <button className="btn auth-submit" type="submit" disabled={pending}>{pending ? "Publishing..." : "Publish listing"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
