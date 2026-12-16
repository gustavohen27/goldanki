import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isModerator } from "@/lib/moderation";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";
import { formatListingPrice } from "@/lib/format-listing-price";
import ListingImageCarousel from "@/app/marketplace/[slug]/listing-image-carousel";
import AccountMenu from "@/app/components/account-menu";
import SiteNavigation from "@/app/components/site-navigation";

type PreviewListing = {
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
  status: string;
  categories: { name: string; slug: string } | null;
  listing_images: { storage_path: string; alt_text: string | null; sort_order: number }[];
  profiles: { display_name: string; username: string | null; city: string | null; state: string | null; country: string } | null;
};

const paymentLabels: Record<string, string> = {
  bitcoin: "Bitcoin",
  pix: "Pix",
  bank_transfer: "Bank transfer",
  cash: "Cash",
  other: "Other",
};

export default async function ModerationListingPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, authData.user.id))) redirect("/legal-acceptance?next=%2Fadmin%2Fmoderation");
  if (!isModerator(authData.user)) redirect("/account");

  const { data, error } = await supabase
    .from("listings")
    .select(\`
      id, seller_id, title, description, kind, product_format, condition, price,
      currency, is_price_negotiable, accepted_payment_methods,
      city, state, country, created_at, status,
      categories(name, slug),
      profiles!listings_seller_id_fkey(display_name, username, city, state, country),
      listing_images(storage_path, alt_text, sort_order)
    \`)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) notFound();
  const listing = data as unknown as PreviewListing;
  const sellerLocation = [listing.city || listing.profiles?.city, listing.state || listing.profiles?.state, listing.country]
    .filter(Boolean).join(", ");
  const paymentMethods = (listing.accepted_payment_methods ?? []).map((method) => paymentLabels[method] ?? method).join(", ");
  const images = [...(listing.listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((item) => ({
    url: supabase.storage.from("listing-images").getPublicUrl(item.storage_path).data.publicUrl,
    alt: item.alt_text || listing.title,
  }));

  return (
    <main className="listing-detail-page">
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
          <SiteNavigation />
          <AccountMenu />
        </div>
      </header>
      <div className="container listing-detail-wrap">
        <Link className="auth-back" href="/admin/moderation">← Back to moderation</Link>
        <div className="dashboard-alert" role="status">
          Moderator preview · This listing is currently {listing.status}. This page is private and does not publish or change the listing.
        </div>
        <div className="listing-detail-grid">
          <section className="listing-detail-main">
            {images.length ? <ListingImageCarousel images={images} /> : (
              <div className="listing-detail-art">
                <span>{listing.kind === "service" ? "✳" : listing.product_format === "digital" ? "◈" : "▱"}</span>
                <small>{listing.kind === "service" ? "SERVICE" : listing.product_format === "digital" ? "DIGITAL PRODUCT" : "PHYSICAL PRODUCT"}</small>
              </div>
            )}
            <div className="listing-detail-heading">
              <div className="eyebrow">{listing.categories?.name ?? "Listing"}</div>
              <h1>{listing.title}</h1>
              <p>{listing.kind === "service" ? "Service offered by an independent seller" : listing.product_format === "digital" ? "Digital product" : "Physical product · " + (listing.condition === "used" ? "Used" : "New")}</p>
            </div>
            <section className="listing-description">
              <h2>About this offer</h2>
              <p>{listing.description}</p>
            </section>
          </section>
          <aside className="listing-detail-sidebar">
            <div className="listing-detail-price-row">
              <div className="listing-detail-price">{formatListingPrice(listing.price, listing.currency, listing.is_price_negotiable)}</div>
            </div>
            <div className="listing-detail-panel">
              <h2>Seller</h2>
              <strong className="listing-seller-name">{listing.profiles?.display_name || "Goldanki seller"}</strong>
              {sellerLocation && <p>{sellerLocation}</p>}
            </div>
            <div className="listing-detail-panel">
              <h2>Payment methods</h2>
              <p>{paymentMethods || "Discuss directly with the seller."}</p>
            </div>
            <div className="listing-detail-panel">
              <h2>Listing information</h2>
              <p>Listing ID: {listing.id}</p>
              <p>Seller ID: {listing.seller_id}</p>
              <p>Created: {new Date(listing.created_at).toLocaleString("en-GB")}</p>
              <p>Status: {listing.status}</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
