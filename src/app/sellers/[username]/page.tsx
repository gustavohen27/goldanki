import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "@/app/components/account-menu";
import BrandLogo from "@/app/components/brand-logo";
import SiteNavigation from "@/app/components/site-navigation";
import { saveSellerProfile } from "../actions";
import SellerProfileMedia from "./seller-profile-media";
import { formatListingPrice } from "@/lib/format-listing-price";

type Profile = {
  id: string; display_name: string; username: string | null; bio: string | null;
  city: string | null; state: string | null; country: string;
  avatar_path: string | null; banner_path: string | null;
};
type Listing = { id: string; title: string; slug: string; kind: string; product_format: string | null; price: number | null; currency: string; categories: { name: string } | null; listing_images: { storage_path: string; alt_text: string | null; sort_order: number }[] };
type Contacts = { contact_whatsapp: string | null; contact_telegram: string | null; contact_email: string | null; bitcoin_address: string | null };

export default async function PublicSellerPage({
  params, searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ edit?: string; saved?: string; image_saved?: string; error?: string }>;
}) {
  const [{ username: profileIdentifier }, queryParams] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const isProfileId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profileIdentifier);
  const [{ data }, { data: authData }] = await Promise.all([
    isProfileId
      ? supabase.from("profiles").select("id, display_name, username, bio, city, state, country, avatar_path, banner_path").eq("id", profileIdentifier).maybeSingle()
      : supabase.from("profiles").select("id, display_name, username, bio, city, state, country, avatar_path, banner_path").eq("username", profileIdentifier.toLowerCase()).maybeSingle(),
    supabase.auth.getClaims(),
  ]);
  if (!data) notFound();
  const profile = data as Profile;
  const viewerId = authData?.claims?.sub;
  const isOwner = typeof viewerId === "string" && viewerId === profile.id;
  const [{ data: listingsData }, { data: publicContacts }, { data: privateContacts }, { data: wallet }] = await Promise.all([
    supabase.from("listings").select("id, title, slug, kind, product_format, price, currency, categories(name), listing_images(storage_path, alt_text, sort_order)").eq("seller_id", profile.id).eq("status", "published").order("published_at", { ascending: false }),
    supabase.from("seller_public_contacts").select("contact_whatsapp, contact_telegram, contact_email, bitcoin_address").eq("seller_id", profile.id).maybeSingle(),
    isOwner ? supabase.from("seller_private_contacts").select("contact_whatsapp, contact_telegram, contact_email").eq("seller_id", profile.id).maybeSingle() : Promise.resolve({ data: null }),
    isOwner ? supabase.from("seller_private_wallets").select("bitcoin_address").eq("seller_id", profile.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const listings = (listingsData ?? []) as unknown as Listing[];
  const visible = publicContacts as Contacts | null;
  const privateData = privateContacts as Contacts | null;
  const savedWallet = wallet as { bitcoin_address: string } | null;
  const location = [profile.city, profile.state, profile.country].filter(Boolean).join(", ");
  const avatarUrl = profile.avatar_path ? supabase.storage.from("seller-avatars").getPublicUrl(profile.avatar_path).data.publicUrl : null;
  const bannerUrl = profile.banner_path ? supabase.storage.from("seller-avatars").getPublicUrl(profile.banner_path).data.publicUrl : null;
  const whatsapp = visible?.contact_whatsapp ?? null;
  const telegram = visible?.contact_telegram ?? null;
  const contactEmail = visible?.contact_email ?? null;
  const publicBitcoinAddress = visible?.bitcoin_address ?? null;
  const editing = isOwner && queryParams.edit === "1";

  return (
    <main className="marketplace-page">
      <header className="site-header"><div className="container header-inner"><BrandLogo /><SiteNavigation /><AccountMenu /></div></header>
      <section className="seller-profile-shell">
        <div className="container">
          <SellerProfileMedia kind="banner" imageUrl={bannerUrl} initial={profile.display_name.slice(0, 1).toUpperCase()} editable={isOwner} />
          <div className="seller-profile-main">
            <div className="seller-profile-identity">
              <SellerProfileMedia kind="avatar" imageUrl={avatarUrl} initial={profile.display_name.slice(0, 1).toUpperCase()} editable={isOwner} />
              <div className="seller-profile-title"><h1>{profile.display_name}</h1><p>{profile.username ? "@" + profile.username : "Profile username not set"}{location ? " · " + location : ""}</p></div>
              {isOwner && <Link className="btn btn-outline seller-edit-button" href={editing ? "/sellers/" + profileIdentifier : "/sellers/" + profileIdentifier + "?edit=1"}>{editing ? "Close editor" : "Edit profile"}</Link>}
            </div>
            {queryParams.saved === "1" && <p className="dashboard-alert success">Your profile has been saved.</p>}
            {queryParams.image_saved === "1" && <p className="dashboard-alert success">Your profile image has been updated.</p>}
            {queryParams.error && isOwner && <p className="dashboard-alert">{queryParams.error}</p>}
            {editing ? (
              <form action={saveSellerProfile} className="seller-inline-editor">
                <section className="settings-section">
                  <h2>About you</h2>
                  <label>Display name<input name="display_name" required minLength={2} maxLength={60} defaultValue={profile.display_name} /></label>
                  <label>Username<input name="username" minLength={3} maxLength={24} pattern="[a-z0-9_]+" defaultValue={profile.username ?? ""} placeholder="Optional — choose a public username" /><small className="settings-help">Optional. You can leave this blank and still use your profile.</small></label>
                  <label>Bio<textarea name="bio" rows={4} maxLength={500} defaultValue={profile.bio ?? ""} /></label>
                  <div className="settings-location-grid">
                    <label>City<input name="city" maxLength={80} defaultValue={profile.city ?? ""} /></label>
                    <label>State / Region<input name="state" maxLength={80} defaultValue={profile.state ?? ""} /></label>
                    <label>Country<input name="country" maxLength={80} defaultValue={profile.country ?? "Brazil"} /></label>
                  </div>
                </section>
                <section className="settings-section">
                  <h2>Contact</h2>
                  <p className="settings-help">Your contact details stay private unless you enable each public option below.</p>
                  <label>WhatsApp<input name="contact_whatsapp" type="tel" maxLength={40} defaultValue={privateData?.contact_whatsapp ?? ""} placeholder="+55 11 99999-9999" /></label>
                  <label className="visibility-toggle"><input type="checkbox" name="show_whatsapp" defaultChecked={Boolean(visible?.contact_whatsapp)} /> Show WhatsApp publicly</label>
                  <label>Telegram<input name="contact_telegram" maxLength={80} defaultValue={privateData?.contact_telegram ?? ""} placeholder="@username" /></label>
                  <label className="visibility-toggle"><input type="checkbox" name="show_telegram" defaultChecked={Boolean(visible?.contact_telegram)} /> Show Telegram publicly</label>
                  <label>Contact email<input name="contact_email" type="email" maxLength={254} defaultValue={privateData?.contact_email ?? ""} /></label>
                  <label className="visibility-toggle"><input type="checkbox" name="show_email" defaultChecked={Boolean(visible?.contact_email)} /> Show email publicly</label>
                </section>
                <section className="settings-section">
                  <h2>Bitcoin receiving address</h2>
                  <p className="settings-help">Your Bitcoin address is private by default. You can choose to display it on your public seller profile. Listing visibility remains a separate setting.</p>
                  <label>Bitcoin on-chain address<input name="bitcoin_address" maxLength={90} defaultValue={savedWallet?.bitcoin_address ?? ""} placeholder="bc1... or 3..." /></label>
                  <label className="visibility-toggle"><input type="checkbox" name="show_bitcoin_publicly" defaultChecked={Boolean(publicBitcoinAddress)} /> Show Bitcoin address publicly on my profile</label>
                  <p className="listing-form-note">Public Bitcoin addresses allow anyone to inspect their associated on-chain activity. Never enter a recovery phrase, private key, or wallet password.</p>
                </section>
                <button className="btn auth-submit" type="submit">Save profile</button>
              </form>
            ) : (
              <>
                {profile.bio && <p className="seller-profile-bio">{profile.bio}</p>}
                {(whatsapp || telegram || contactEmail || publicBitcoinAddress) && <section className="seller-contact-section"><h2>Contact this seller</h2><div className="seller-public-contacts">{whatsapp && <a href={"https://wa.me/" + whatsapp.replace(/\D/g, "")} target="_blank" rel="noreferrer">WhatsApp</a>}{telegram && <a href={"https://t.me/" + telegram.replace(/^@/, "")} target="_blank" rel="noreferrer">Telegram</a>}{contactEmail && <a href={"mailto:" + contactEmail}>Email</a>}{publicBitcoinAddress && <div className="seller-public-bitcoin"><span className="seller-public-bitcoin-label">Bitcoin address</span><code>{publicBitcoinAddress}</code></div>}</div></section>}
              </>
            )}
          </div>
        </div>
      </section>
      <section className="container marketplace-content"><div className="section-heading"><div><div className="eyebrow">Seller&apos;s offers</div><h2>Published listings</h2></div><span className="marketplace-result-count">{listings.length} listings</span></div>
        {listings.length ? <div className="marketplace-grid">{listings.map(item => <article className="seller-profile-listing-card" key={item.id}><Link className="marketplace-card seller-profile-listing-link" href={"/marketplace/" + item.slug}><div className="marketplace-card-art">{item.listing_images?.length ? <img className="marketplace-card-image" src={supabase.storage.from("listing-images").getPublicUrl([...item.listing_images].sort((a, b) => a.sort_order - b.sort_order)[0].storage_path).data.publicUrl} alt={item.title} /> : <span className="marketplace-card-symbol">{item.kind === "service" ? "✳" : item.product_format === "digital" ? "◈" : "▱"}</span>}<small className="marketplace-card-type">{item.categories?.name ?? "Listing"}</small></div><div className="marketplace-card-body"><h2>{item.title}</h2><div className="marketplace-card-bottom"><strong>{item.price === null ? "Contact for price" : formatListingPrice(item.price, item.currency)}</strong><span>View offer ↗</span></div></div></Link>{isOwner && <details className="seller-profile-listing-menu">
                  <summary aria-label={"Listing actions for " + item.title} title="Listing actions"><span aria-hidden="true">•••</span></summary>
                  <div className="seller-profile-listing-menu-popover">
                    <Link href={"/marketplace/" + item.slug}>View listing</Link>
                    <Link href={"/account/listings/" + item.id + "/edit"}>Edit listing</Link>
                  </div>
                </details>}</article>)}</div> : <div className="marketplace-empty"><h2>No published listings yet.</h2><p>This seller has not published any offers.</p></div>}
      </section>
    </main>
  );
}
