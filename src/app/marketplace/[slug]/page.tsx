import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "@/app/components/account-menu";
import SavedListingButton from "@/app/components/saved-listing-button";
import { formatListingPrice } from "@/lib/format-listing-price";
import { reportListing } from "./actions";

type Listing = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  kind: "product" | "service";
  product_format: "physical" | "digital" | null;
  condition: "new" | "used" | "not_applicable";
  price: number | null;
  currency: string;
  is_price_negotiable: boolean;
  accepted_payment_methods: string[];
  city: string | null;
  state: string | null;
  country: string;
  created_at: string;
  categories: { name: string; slug: string } | null;
  listing_images: { storage_path: string; alt_text: string | null; sort_order: number }[];
  profiles: {
    display_name: string;
    username: string | null;
    city: string | null;
    state: string | null;
    country: string;
    id: string;
  } | null;
};

const paymentLabels: Record<string, string> = {
  bitcoin: "Bitcoin",
  pix: "Pix",
  bank_transfer: "Bank transfer",
  cash: "Cash",
  other: "Other",
};

export default async function ListingDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ reported?: string; report_error?: string }> }) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select(`
      id, seller_id, title, description, kind, product_format, condition, price,
      currency, is_price_negotiable, accepted_payment_methods,
      city, state, country, created_at,
      categories(name, slug),
      profiles!listings_seller_id_fkey(id, display_name, username, city, state, country),
      listing_images(storage_path, alt_text, sort_order)
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) notFound();
  const listing = data as unknown as Listing;
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims?.sub;
  const { data: savedRow } = typeof userId === "string"
    ? await supabase.from("saved_listings").select("listing_id").eq("user_id", userId).eq("listing_id", listing.id).maybeSingle()
    : { data: null };
  const sellerLocation = [listing.city || listing.profiles?.city, listing.state || listing.profiles?.state]
    .filter(Boolean).join(", ");
  const paymentMethods = listing.accepted_payment_methods
    .map((method) => paymentLabels[method] ?? method)
    .join(", ");
  const [{ data: wallet }, { data: contacts }] = await Promise.all([listing.accepted_payment_methods.includes("bitcoin")
    ? supabase.from("listing_bitcoin_wallets").select("bitcoin_address").eq("listing_id", listing.id).maybeSingle()
    : Promise.resolve({ data: null }),
    listing.profiles?.id ? supabase.from("seller_public_contacts").select("contact_whatsapp, contact_telegram, contact_email").eq("seller_id", listing.profiles.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const publicContacts = contacts as { contact_whatsapp: string | null; contact_telegram: string | null; contact_email: string | null } | null;

  return (
    <main className="listing-detail-page">
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
          <nav className="nav" aria-label="Main navigation">
            <Link href="/marketplace">Marketplace</Link>
            <Link href="/#categories">Categories</Link>
            <Link href="/#how-it-works">How it works</Link>
          </nav>
          <AccountMenu />
        </div>
      </header>

      <div className="container listing-detail-wrap">
        <Link className="auth-back" href="/marketplace">← Back to marketplace</Link>
        <div className="listing-detail-grid">
          <section className="listing-detail-main">
            {listing.listing_images?.length ? (
              <div className="listing-detail-gallery">
                {[...listing.listing_images].sort((a, b) => a.sort_order - b.sort_order).map((image) => (
                  <img key={image.storage_path} src={supabase.storage.from("listing-images").getPublicUrl(image.storage_path).data.publicUrl} alt={image.alt_text || listing.title} />
                ))}
              </div>
            ) : (
              <div className="listing-detail-art">
                <span>{listing.kind === "service" ? "✳" : listing.product_format === "digital" ? "◈" : "▱"}</span>
                <small>{listing.kind === "service" ? "SERVICE" : listing.product_format === "digital" ? "DIGITAL PRODUCT" : "PHYSICAL PRODUCT"}</small>
              </div>
            )}
            <div className="listing-detail-heading">
              <div className="eyebrow">{listing.categories?.name ?? "Listing"}</div>
              <h1>{listing.title}</h1>
              <p>{listing.kind === "service" ? "Service offered by an independent seller" : listing.product_format === "digital" ? "Digital product" : `Physical product · ${listing.condition === "used" ? "Used" : "New"}`}</p>
            </div>
            <section className="listing-description">
              <h2>About this offer</h2>
              <p>{listing.description}</p>
            </section>
          </section>

          <aside className="listing-detail-sidebar">
            <div className="listing-detail-price-row"><div className="listing-detail-price">{formatListingPrice(listing.price, listing.currency, listing.is_price_negotiable)}</div><SavedListingButton listingId={listing.id} initialSaved={Boolean(savedRow)} /></div>
            <div className="listing-detail-panel">
              <h2>Seller</h2>
              <strong className="listing-seller-name">{listing.profiles?.display_name || "Goldanki seller"}</strong>
              {listing.profiles?.username && <p><Link href={"/sellers/" + listing.profiles.username}>View public seller profile ↗</Link></p>}
              {(publicContacts?.contact_whatsapp || publicContacts?.contact_telegram || publicContacts?.contact_email) && <div className="listing-seller-contact"><strong>Contact</strong><div>{publicContacts.contact_whatsapp && <a href={"https://wa.me/" + publicContacts.contact_whatsapp.replace(/\D/g, "")} target="_blank" rel="noreferrer">WhatsApp</a>}{publicContacts.contact_telegram && <a href={"https://t.me/" + publicContacts.contact_telegram.replace(/^@/, "")} target="_blank" rel="noreferrer">Telegram</a>}{publicContacts.contact_email && <a href={"mailto:" + publicContacts.contact_email}>Email</a>}</div></div>}
              {sellerLocation && <p>{sellerLocation}</p>}
            </div>
            <div className="listing-detail-panel">
              <h2>Payment methods</h2>
              <p>{paymentMethods || "Discuss directly with the seller."}</p>
              {wallet?.bitcoin_address && <div className="bitcoin-wallet-box"><strong>Bitcoin on-chain address</strong><code>{wallet.bitcoin_address}</code><p>Verify the address carefully before sending. Payment is arranged directly with the seller.</p></div>}
            </div>
            <div className="listing-contact-note">
              <strong>Connect directly.</strong>
              <p>Use the seller&apos;s public profile for available contact options. Goldanki does not process or hold payments.</p>
            </div>
            <div className="listing-report-section">
              {queryParams.reported === "1" && <p className="dashboard-alert success">Thank you. Your report has been submitted for review.</p>}
              {queryParams.report_error === "duplicate" && <p className="dashboard-alert">You have already reported this listing.</p>}
              {queryParams.report_error === "unavailable" && <p className="dashboard-alert">This listing cannot be reported.</p>}
              {queryParams.report_error === "failed" && <p className="dashboard-alert">We couldn’t submit your report. Please try again.</p>}
              {userId && listing.seller_id !== userId ? (
                <details>
                  <summary>Report this listing</summary>
                  <form action={reportListing} className="listing-report-form">
                    <input type="hidden" name="slug" value={slug} />
                    <label htmlFor="report-reason">Reason</label>
                    <select id="report-reason" name="reason" required defaultValue="">
                      <option value="" disabled>Select a reason</option>
                      <option>Fraud or scam</option>
                      <option>Prohibited or illegal item</option>
                      <option>Misleading information</option>
                      <option>Duplicate listing</option>
                      <option>Other</option>
                    </select>
                    <label htmlFor="report-details">Additional details (optional)</label>
                    <textarea id="report-details" name="details" rows={3} maxLength={1000} placeholder="Share relevant details..." />
                    <button className="btn btn-outline" type="submit">Submit report</button>
                  </form>
                </details>
              ) : !userId ? (
                <Link className="listing-report-signup" href="/signup">Create an account to report this listing.</Link>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
