"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createListing } from "./actions";
import { updateListing } from "../[id]/edit/actions";
import ListingTypeFields from "./listing-type-fields";

type Category = { id: string; name: string; slug: string };
type ExistingImage = { storagePath: string; url: string; alt: string };
type ListingInitialData = {
  id: string; title: string; description: string; categoryId: string;
  price: string; currency: string; paymentMethods: string[];
  city: string; state: string; condition: string;
  showBitcoinWallet: boolean; images: ExistingImage[];
};
type ActionState = { error: string; paymentMethods?: string[]; showBitcoinWallet?: boolean } | null;
type ImageItem = { key: string; src: string; storagePath?: string; file?: File };
const initialState: ActionState = null;

export default function ListingCreateForm({
  categories,
  mode = "create",
  listing,
}: {
  categories: Category[];
  mode?: "create" | "edit";
  listing?: ListingInitialData;
}) {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [currency, setCurrency] = useState(listing?.currency ?? "BTC");
  const [title, setTitle] = useState(listing?.title ?? "");
  const [price, setPrice] = useState(listing?.price ?? "");
  const [city, setCity] = useState(listing?.city ?? "");
  const [region, setRegion] = useState(listing?.state ?? "");
  const [description, setDescription] = useState(listing?.description ?? "");
  const [paymentMethods, setPaymentMethods] = useState<string[]>(listing?.paymentMethods ?? ["bitcoin"]);
  const [showBitcoinWallet, setShowBitcoinWallet] = useState(listing?.showBitcoinWallet ?? false);
  const [condition, setCondition] = useState(listing?.condition ?? "new");
  const [imageItems, setImageItems] = useState<ImageItem[]>(() => (listing?.images ?? []).map((image) => ({
    key: image.storagePath, src: image.url, storagePath: image.storagePath,
  })));
  const imageInputRef = useRef<HTMLInputElement>(null);
  const selectedImageFiles = useRef<File[]>([]);

  useEffect(() => {
    if (state?.paymentMethods) setPaymentMethods(state.paymentMethods);
    if (state?.showBitcoinWallet !== undefined) setShowBitcoinWallet(state.showBitcoinWallet);
  }, [state]);

  function togglePayment(method: string, checked: boolean) {
    setPaymentMethods((current) => checked ? [...current, method] : current.filter((item) => item !== method));
  }

  function selectImages(files: File[]) {
    const remaining = Math.max(0, 5 - imageItems.length);
    const accepted = files.slice(0, remaining);
    selectedImageFiles.current.forEach((file) => {
      const oldPreview = imageItems.find((item) => item.file === file);
      if (oldPreview) URL.revokeObjectURL(oldPreview.src);
    });
    const combined = [...selectedImageFiles.current, ...accepted];
    const transfer = new DataTransfer();
    combined.forEach((file) => transfer.items.add(file));
    if (imageInputRef.current) imageInputRef.current.files = transfer.files;
    selectedImageFiles.current = combined;
    const newItems = combined.map((file) => { const src = URL.createObjectURL(file); return { key: src, src, file }; });
    setImageItems((current) => [...current.filter((item) => item.storagePath), ...newItems]);
  }

  function removeImage(index: number) {
    const item = imageItems[index];
    if (item?.file) {
      const fileIndex = selectedImageFiles.current.indexOf(item.file);
      selectedImageFiles.current = selectedImageFiles.current.filter((_, currentIndex) => currentIndex !== fileIndex);
      const transfer = new DataTransfer();
      selectedImageFiles.current.forEach((file) => transfer.items.add(file));
      if (imageInputRef.current) imageInputRef.current.files = transfer.files;
      URL.revokeObjectURL(item.src);
    }
    setImageItems((current) => current.filter((_, currentIndex) => currentIndex !== index));
  }

  const action = mode === "edit" ? updateListing : formAction;

  return (
    <form action={action} className="auth-form listing-form">
      {mode === "edit" && listing && <input type="hidden" name="listing_id" value={listing.id} />}
      {mode === "create" && state?.error && <p className="dashboard-alert" role="alert">{state.error}</p>}
      <ListingTypeFields categories={categories} condition={condition} onConditionChange={setCondition} initialCategoryId={listing?.categoryId ?? ""}>
        <label>Listing title<input name="title" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={5} maxLength={100} placeholder="Give your listing a clear title" /></label>
      </ListingTypeFields>
      <div className="listing-price-currency-grid">
        <label>Currency<select name="currency" value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="BRL">BRL — Brazilian real</option><option value="USD">USD — US dollar</option><option value="EUR">EUR — Euro</option><option value="BTC">BTC — Bitcoin</option></select></label>
        <label>Price<input name="price" type="text" inputMode="decimal" autoComplete="off" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Leave blank for contact price" /></label>
      </div>
      <section className="listing-location-fields"><div><h2>Listing location</h2><p className="listing-form-note">Help nearby buyers find your offer. You can leave these fields blank for fully digital products or remote services.</p></div><div className="settings-location-grid"><label>City<input name="city" value={city} onChange={(event) => setCity(event.target.value)} maxLength={80} placeholder="e.g. Your city" /></label><label>State / Region<input name="state" value={region} onChange={(event) => setRegion(event.target.value)} maxLength={80} placeholder="e.g. State, province or region" /></label></div></section>
      <section className="listing-image-field">
        <div><strong>Listing photos</strong><small>Up to 5 images · JPG, PNG, or WebP · 2 MB maximum per image.</small></div>
        {imageItems.filter((item) => item.storagePath).map((item) => <input key={item.storagePath} type="hidden" name="kept_image_paths" value={item.storagePath} />)}
        <input ref={imageInputRef} className="listing-image-input-hidden" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => selectImages(Array.from(event.target.files ?? []))} />
        <div className="listing-image-picker-grid">
          {imageItems.map((item, index) => <div className="listing-image-picker-tile" key={item.key}><img src={item.src} alt={"Listing photo " + (index + 1)} /><button type="button" aria-label={"Remove photo " + (index + 1)} onClick={() => removeImage(index)}>×</button></div>)}
          {imageItems.length < 5 && <button className="listing-image-add-tile" type="button" onClick={() => imageInputRef.current?.click()} aria-label="Add listing photos"><span>+</span></button>}
        </div>
        <small>The first photo will appear on listing cards. {imageItems.length}/5 selected.</small>
      </section>
      <label>Description<textarea name="description" value={description} onChange={(event) => setDescription(event.target.value)} required minLength={20} maxLength={10000} rows={6} placeholder="Describe your product or service in at least 20 characters." /></label>
      <fieldset className="payment-fieldset"><legend>Accepted payment methods</legend>
        {([[ "bitcoin", "Bitcoin" ], [ "pix", "Pix" ], [ "bank_transfer", "Bank transfer" ], [ "cash", "Cash" ], [ "other", "Other" ]] as const).map(([value,label]) => <label key={value}><input type="checkbox" name="payment_methods" value={value} checked={paymentMethods.includes(value)} onChange={(event) => togglePayment(value,event.target.checked)} /> {label}</label>)}
      </fieldset>
      <label className="bitcoin-listing-toggle"><input type="checkbox" name="show_bitcoin_wallet" checked={showBitcoinWallet} onChange={(event) => setShowBitcoinWallet(event.target.checked)} /><span className="bitcoin-listing-toggle-copy">Show my saved Bitcoin address on this listing<small>Set your address in Seller settings first. It will only appear here if Bitcoin is accepted.</small></span></label>
      <p className="listing-form-note">{mode === "edit" ? "Your listing URL, favorites and publication status will be preserved." : "Publishing is free. Each seller can have up to three active listings."} Buyers and sellers arrange payment directly; Goldanki does not process or hold payments.</p>
      <button className="btn auth-submit" type="submit" disabled={mode === "create" && pending}>{mode === "create" ? (pending ? "Publishing..." : "Publish listing") : "Save changes"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
