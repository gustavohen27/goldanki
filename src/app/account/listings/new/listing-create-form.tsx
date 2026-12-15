"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createListing } from "./actions";
import ListingTypeFields from "./listing-type-fields";

type Category = { id: string; name: string; slug: string };
type ActionState = { error: string; paymentMethods?: string[]; showBitcoinWallet?: boolean } | null;
const initialState: ActionState = null;

export default function ListingCreateForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [currency, setCurrency] = useState("BTC");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [description, setDescription] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<string[]>(["bitcoin"]);
  const [showBitcoinWallet, setShowBitcoinWallet] = useState(false);
  const [condition, setCondition] = useState("new");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const selectedImageFiles = useRef<File[]>([]);

  useEffect(() => {
    if (state?.paymentMethods) setPaymentMethods(state.paymentMethods);
    if (state?.showBitcoinWallet !== undefined) setShowBitcoinWallet(state.showBitcoinWallet);
  }, [state]);

  function togglePayment(method: string, checked: boolean) {
    setPaymentMethods((current) => checked ? [...current, method] : current.filter((item) => item !== method));
  }

  return (
    <form action={formAction} className="auth-form listing-form">
      {state?.error && <p className="dashboard-alert" role="alert">{state.error}</p>}
      <ListingTypeFields categories={categories} condition={condition} onConditionChange={setCondition}>
        <label>Listing title<input name="title" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={5} maxLength={100} placeholder="Give your listing a clear title" /></label>
      </ListingTypeFields>
      <div className="listing-price-currency-grid">
        <label>Currency<select name="currency" value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="BRL">BRL — Brazilian real</option><option value="USD">USD — US dollar</option><option value="EUR">EUR — Euro</option><option value="BTC">BTC — Bitcoin</option></select></label>
        <label>Price<input name="price" type="text" inputMode="decimal" autoComplete="off" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Leave blank for contact price" /></label>
      </div>
      <section className="listing-location-fields"><div><h2>Listing location</h2><p className="listing-form-note">Help nearby buyers find your offer. You can leave these fields blank for fully digital products or remote services.</p></div><div className="settings-location-grid"><label>City<input name="city" value={city} onChange={(event) => setCity(event.target.value)} maxLength={80} placeholder="e.g. Your city" /></label><label>State / Region<input name="state" value={region} onChange={(event) => setRegion(event.target.value)} maxLength={80} placeholder="e.g. Your state or region" /></label></div></section>
      <section className="listing-image-field">
        <div><strong>Listing photos</strong><small>Up to 5 images · JPG, PNG, or WebP · 2 MB maximum per image.</small></div>
        <input ref={imageInputRef} className="listing-image-input-hidden" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => {
          const selected = Array.from(event.target.files ?? []);
          const combined = [...selectedImageFiles.current, ...selected].slice(0, 5);
          const transfer = new DataTransfer();
          combined.forEach((file) => transfer.items.add(file));
          if (imageInputRef.current) imageInputRef.current.files = transfer.files;
          selectedImageFiles.current = combined;
          imagePreviews.forEach((url) => URL.revokeObjectURL(url));
          setImagePreviews(combined.map((file) => URL.createObjectURL(file)));
        }} />
        <div className="listing-image-picker-grid">
          {imagePreviews.map((url, index) => <div className="listing-image-picker-tile" key={url}><img src={url} alt={"Selected listing photo " + (index + 1)} /><button type="button" aria-label={"Remove photo " + (index + 1)} onClick={() => {
            const files = Array.from(imageInputRef.current?.files ?? []).filter((_, fileIndex) => fileIndex !== index);
            const transfer = new DataTransfer(); files.forEach((file) => transfer.items.add(file));
            if (imageInputRef.current) imageInputRef.current.files = transfer.files;
            selectedImageFiles.current = files;
            URL.revokeObjectURL(url); setImagePreviews(files.map((file) => URL.createObjectURL(file)));
          }}>×</button></div>)}
          {imagePreviews.length < 5 && <button className="listing-image-add-tile" type="button" onClick={() => imageInputRef.current?.click()} aria-label="Add listing photos"><span>+</span></button>}
        </div>
        <small>The first photo will appear on listing cards.</small>
      </section>
      <label>Description<textarea name="description" value={description} onChange={(event) => setDescription(event.target.value)} required minLength={20} maxLength={10000} rows={6} placeholder="Describe your product or service in at least 20 characters." /></label>
      <fieldset className="payment-fieldset"><legend>Accepted payment methods</legend>
        {([["bitcoin","Bitcoin"],["pix","Pix"],["bank_transfer","Bank transfer"],["cash","Cash"],["other","Other"]] as const).map(([value,label]) => <label key={value}><input type="checkbox" name="payment_methods" value={value} checked={paymentMethods.includes(value)} onChange={(event) => togglePayment(value,event.target.checked)} /> {label}</label>)}
      </fieldset>
      <label className="bitcoin-listing-toggle"><input type="checkbox" name="show_bitcoin_wallet" checked={showBitcoinWallet} onChange={(event) => setShowBitcoinWallet(event.target.checked)} /> Show my saved Bitcoin address on this listing <small>Set your address in Seller settings first. It will only appear here if Bitcoin is accepted.</small></label>
      <p className="listing-form-note">Publishing is free. Each seller can have up to three active listings. Buyers and sellers arrange payment directly; Goldanki does not process or hold payments.</p>
      <button className="btn auth-submit" type="submit" disabled={pending}>{pending ? "Publishing..." : "Publish listing"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
