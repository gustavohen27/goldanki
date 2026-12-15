import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveSellerSettings } from "./actions";

type Profile = { display_name: string; username: string | null; bio: string | null; city: string | null; state: string | null; country: string; avatar_path: string | null };
type Contacts = { contact_whatsapp: string | null; contact_telegram: string | null; contact_email: string | null };
type Wallet = { bitcoin_address: string };

export default async function SellerSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");

  const [{ data: profile }, { data: contacts }, { data: publicContacts }, { data: wallet }] = await Promise.all([
    supabase.from("profiles").select("display_name, username, bio, city, state, country, avatar_path").eq("id", sellerId).maybeSingle(),
    supabase.from("seller_private_contacts").select("contact_whatsapp, contact_telegram, contact_email").eq("seller_id", sellerId).maybeSingle(),
    supabase.from("seller_public_contacts").select("contact_whatsapp, contact_telegram, contact_email").eq("seller_id", sellerId).maybeSingle(),
    supabase.from("seller_private_wallets").select("bitcoin_address").eq("seller_id", sellerId).maybeSingle(),
  ]);
  const p = profile as Profile | null;
  const c = contacts as Contacts | null;
  const visible = publicContacts as Contacts | null;
  const savedWallet = wallet as Wallet | null;

  return (
    <main className="account-page account-page-wide">
      <div className="account-dashboard">
        <header className="dashboard-header">
          <Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
          <Link className="text-link-button" href="/account">Back to dashboard</Link>
        </header>
        <div className="dashboard-welcome"><div><div className="eyebrow">Seller settings</div><h1>Your public profile.</h1><p>Manage what buyers can see and how they can contact you.</p></div></div>
        {params.saved === "1" && <p className="dashboard-alert success">Your settings have been saved.</p>}
        {params.error && <p className="dashboard-alert">{params.error}</p>}
        <form action={saveSellerSettings} className="auth-form settings-form">
          <section className="settings-section">
            <h2>Public profile</h2>
            <p className="settings-help">These details appear on your seller page.</p>
            <label>Profile photo <small>JPG, PNG, or WebP · maximum 2 MB</small><input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" /></label>
            <label>Display name<input name="display_name" required minLength={2} maxLength={60} defaultValue={p?.display_name ?? ""} /></label>
            <label>Username <small>Your public profile address: /sellers/username</small><input name="username" required minLength={3} maxLength={24} pattern="[a-z0-9_]+" defaultValue={p?.username ?? ""} placeholder="your_username" /></label>
            <label>Bio<textarea name="bio" rows={4} maxLength={500} defaultValue={p?.bio ?? ""} placeholder="Tell buyers a little about yourself." /></label>
            <div className="settings-location-grid">
              <label>City<input name="city" maxLength={80} defaultValue={p?.city ?? ""} /></label>
              <label>State / Region<input name="state" maxLength={80} defaultValue={p?.state ?? ""} /></label>
              <label>Country<input name="country" maxLength={80} defaultValue={p?.country ?? "Brazil"} /></label>
            </div>
          </section>
          <section className="settings-section">
            <h2>Crypto payment details</h2>
            <p className="settings-help">Save your Bitcoin on-chain receiving address privately. You can choose which listings display it. Your wallet address is never shown on your seller profile automatically.</p>
            <label>Bitcoin receiving address<input name="bitcoin_address" maxLength={90} defaultValue={savedWallet?.bitcoin_address ?? ""} placeholder="bc1..." /></label>
            <p className="listing-form-note">Only enter a public receiving address. Never enter a recovery phrase, private key, or wallet password.</p>
          </section>
          <section className="settings-section">
            <h2>Contact details</h2>
            <p className="settings-help">Your contact information is private by default. Choose separately what appears on your public seller profile.</p>
            <label>WhatsApp<input name="contact_whatsapp" type="tel" maxLength={40} defaultValue={c?.contact_whatsapp ?? ""} placeholder="+55 11 99999-9999" /></label>
            <label className="visibility-toggle"><input type="checkbox" name="show_whatsapp" defaultChecked={Boolean(visible?.contact_whatsapp)} /> Show WhatsApp publicly</label>
            <label>Telegram<input name="contact_telegram" maxLength={80} defaultValue={c?.contact_telegram ?? ""} placeholder="@username" /></label>
            <label className="visibility-toggle"><input type="checkbox" name="show_telegram" defaultChecked={Boolean(visible?.contact_telegram)} /> Show Telegram publicly</label>
            <label>Contact email<input name="contact_email" type="email" maxLength={254} defaultValue={c?.contact_email ?? ""} placeholder="contact@example.com" /></label>
            <label className="visibility-toggle"><input type="checkbox" name="show_email" defaultChecked={Boolean(visible?.contact_email)} /> Show email publicly</label>
          </section>
          <p className="listing-form-note">Never enter a password, wallet recovery phrase, or private key here. Goldanki does not process payments.</p>
          <button className="btn auth-submit" type="submit">Save settings</button>
        </form>
        {p?.username && <Link className="auth-back" href={"/sellers/" + p.username}>View your public seller profile ↗</Link>}
      </div>
    </main>
  );
}
