import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "@/app/components/account-menu";
import BrandLogo from "@/app/components/brand-logo";
import SiteNavigation from "@/app/components/site-navigation";
import SavedListingButton from "@/app/components/saved-listing-button";
import OwnerListingMenu from "@/app/components/owner-listing-menu";
import { formatListingPrice } from "@/lib/format-listing-price";

type Listing = {
  id: string;
  seller_id: string;
  title: string;
  slug: string;
  description: string;
  kind: "product" | "service";
  product_format: "physical" | "digital" | null;
  condition: "new" | "used" | "not_applicable";
  price: number | null;
  currency: string;
  is_price_negotiable: boolean;
  city: string | null;
  state: string | null;
  created_at: string;
  categories: { name: string; slug: string } | null;
  profiles: { id: string; display_name: string; username: string | null } | null;
  listing_images: { storage_path: string; alt_text: string | null; sort_order: number }[];
};

const categories = [
  { value: "all", label: "All offers" },
  { value: "digital-products", label: "Digital products" },
  { value: "physical-goods", label: "Physical goods" },
  { value: "services", label: "Services" },
];

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; city?: string; state?: string; currency?: string }>;
}) {
  const params = await searchParams;
  const search = (params.q ?? "").trim().slice(0, 80);
  const city = (params.city ?? "").trim().slice(0, 80);
  const state = (params.state ?? "").trim().slice(0, 80);\n  const currency = ["BRL", "USD", "EUR", "BTC"].includes((params.currency ?? "").toUpperCase()) ? (params.currency ?? "").toUpperCase() : "";
  const activeCategory = categories.some((item) => item.value === params.category)
    ? params.category!
    : "all";

  const supabase = await createClient();
  let query = supabase
    .from("listings")
    .select(`
      id, seller_id, title, slug, description, kind, product_format, condition,
      price, currency, is_price_negotiable, city, state, created_at,
      categories!inner(name, slug),
      profiles!listings_seller_id_fkey(id, display_name, username),
      listing_images(storage_path, alt_text, sort_order)
    `)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(60);

  if (search) query = query.ilike("title", `%${search.replace(/[%_,]/g, " ")}%`);
  if (activeCategory !== "all") query = query.eq("categories.slug", activeCategory);
  if (city) query = query.ilike("city", `%${city.replace(/[%_,]/g, " ")}%`);
  if (state) query = query.ilike("state", `%${state.replace(/[%_,]/g, " ")}%`);\n  if (currency) query = query.eq("currency", currency);

  const { data, error } = await query;
  const listings = (data ?? []) as unknown as Listing[];
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims?.sub;
  const { data: savedRows } = typeof userId === "string"
    ? await supabase.from("saved_listings").select("listing_id").eq("user_id", userId)
    : { data: [] };
  const savedIds = new Set((savedRows ?? []).map((row) => row.listing_id));

  return (
    <main className="marketplace-page">
      <header className="site-header">
        <div className="container header-inner">
          <BrandLogo />
          <SiteNavigation />
          <AccountMenu />
        </div>
      </header>

      <section className="marketplace-intro">
        <div className="container">
          <div className="eyebrow">Discover something good</div>
          <h1>The marketplace.</h1>
          <p>Explore products and services offered directly by people.</p>
          <form className="marketplace-search" action="/marketplace" method="get">
            <input name="q" aria-label="Search listings" placeholder="Search listings by title..." defaultValue={search} maxLength={80} />
            {activeCategory !== "all" && <input type="hidden" name="category" value={activeCategory} />}
            <input name="city" aria-label="Filter by city" placeholder="City" defaultValue={city} maxLength={80} />
            <input name="state" aria-label="Filter by state or region" placeholder="State / region" defaultValue={state} maxLength={80} />\n            <select name="currency" aria-label="Filter by currency" defaultValue={currency}><option value="">Any currency</option><option value="BTC">₿ Bitcoin</option><option value="BRL">BRL</option><option value="USD">USD</option><option value="EUR">EUR</option></select>
            <button className="btn" type="submit">Search</button>
          </form>
        </div>
      </section>

      <section className="container marketplace-content">
        <div className="marketplace-toolbar">
          <div className="marketplace-filters" aria-label="Filter by category">
            {categories.map((category) => (
              <Link
                key={category.value}
                className={activeCategory === category.value ? "marketplace-filter active" : "marketplace-filter"}
                href={category.value === "all"
                  ? new URLSearchParams({ ...(search ? { q: search } : {}), ...(city ? { city } : {}), ...(state ? { state } : {}), ...(currency ? { currency } : {}) }).toString() ? `/marketplace?${new URLSearchParams({ ...(search ? { q: search } : {}), ...(city ? { city } : {}), ...(state ? { state } : {}) }).toString()}` : "/marketplace"
                  : `/marketplace?${new URLSearchParams({ category: category.value, ...(search ? { q: search } : {}), ...(city ? { city } : {}), ...(state ? { state } : {}) }).toString()}`}
              >
                {category.label}
              </Link>
            ))}
          </div>
          <span className="marketplace-result-count">{listings.length} {listings.length === 1 ? "listing" : "listings"}</span>
        </div>

        {error ? (
          <div className="marketplace-empty"><h2>We couldn’t load the marketplace.</h2><p>Please refresh the page and try again.</p></div>
        ) : listings.length === 0 ? (
          <div className="marketplace-empty">
            <div className="dashboard-empty-icon">◈</div>
            <h2>No listings found.</h2>
            <p>Try another search or choose a different category.</p>
            <Link className="btn" href="/marketplace">View all listings</Link>
          </div>
        ) : (
          <div className="marketplace-grid">
            {listings.map((listing) => (
              <article className="marketplace-card" key={listing.id}>
                <div className="marketplace-card-top-actions"><SavedListingButton listingId={listing.id} initialSaved={savedIds.has(listing.id)} /><OwnerListingMenu listingId={listing.id} slug={listing.slug} isOwner={userId === listing.seller_id} isAuthenticated={typeof userId === "string"} /></div>
                <Link className="marketplace-card-art" href={`/marketplace/${listing.slug}`} aria-label={`View ${listing.title}`}>
                  {listing.listing_images?.length ? <img className="marketplace-card-image" src={supabase.storage.from("listing-images").getPublicUrl([...listing.listing_images].sort((a, b) => a.sort_order - b.sort_order)[0].storage_path).data.publicUrl} alt={listing.title} /> : <span className="marketplace-card-symbol">{listing.kind === "service" ? "✳" : listing.product_format === "digital" ? "◈" : "▱"}</span>}
                  <span className="marketplace-card-type">{listing.kind === "service" ? "SERVICE" : listing.product_format === "digital" ? "DIGITAL" : "PHYSICAL"}</span>
                </Link>
                <div className="marketplace-card-body">
                  <div className="marketplace-card-meta">
                    <span>{listing.categories?.name ?? "Listing"}</span>
                    {listing.kind === "product" && listing.product_format === "physical" && <span>{listing.condition === "used" ? "Used" : "New"}</span>}
                  </div>
                  <h2><Link href={`/marketplace/${listing.slug}`}>{listing.title}</Link></h2>
                  <p className="marketplace-card-seller">By <Link href={"/sellers/" + (listing.profiles?.username || listing.profiles?.id || listing.seller_id)}>{listing.profiles?.display_name || "Goldanki seller"}</Link></p>
                  {(listing.city || listing.state) && <p className="marketplace-card-location">⌖ {[listing.city, listing.state].filter(Boolean).join(", ")}</p> }
                  <div className="marketplace-card-bottom">
                    <strong>{formatListingPrice(listing.price, listing.currency, listing.is_price_negotiable)}</strong>
                    <Link href={`/marketplace/${listing.slug}`} aria-label={`View ${listing.title}`}>View offer ↗</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="marketplace-disclaimer">Goldanki connects buyers and sellers. Payments and delivery are arranged directly between them.</p>
      </section>
    </main>
  );
}
