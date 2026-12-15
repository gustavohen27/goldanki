import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "@/app/components/account-menu";
import SavedListingButton from "@/app/components/saved-listing-button";
import { formatListingPrice } from "@/lib/format-listing-price";

type Listing = {
  id: string;
  title: string;
  slug: string;
  kind: "product" | "service";
  product_format: "physical" | "digital" | null;
  condition: "new" | "used" | "not_applicable";
  price: number | null;
  currency: string;
  is_price_negotiable: boolean;
  categories: { name: string } | null;
  profiles: { display_name: string; username: string | null } | null;
  listing_images: { storage_path: string; alt_text: string | null; sort_order: number }[];
};

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const userId = authData?.claims?.sub;
  if (authError || typeof userId !== "string") redirect("/login?next=%2Faccount%2Ffavorites");

  const { data: savedRows, error } = await supabase
    .from("saved_listings")
    .select("listing_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  const ids = (savedRows ?? []).map((row) => row.listing_id);
  const { data: listingRows } = ids.length
    ? await supabase.from("listings").select(`
        id, title, slug, kind, product_format, condition, price, currency,
        is_price_negotiable, categories(name),
        profiles!listings_seller_id_fkey(display_name, username),
        listing_images(storage_path, alt_text, sort_order)
      `).in("id", ids).eq("status", "published")
    : { data: [] };

  const listingMap = new Map(((listingRows ?? []) as unknown as Listing[]).map((listing) => [listing.id, listing]));
  const listings = ids.map((id) => listingMap.get(id)).filter((listing): listing is Listing => Boolean(listing));

  return (
    <main className="marketplace-page">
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
      <section className="container marketplace-content">
        <div className="saved-listings-heading">
          <div><div className="eyebrow">Your collection</div><h1>My favorites.</h1></div>
          <Link className="btn btn-outline" href="/marketplace">Explore marketplace</Link>
        </div>
        {error ? (
          <div className="marketplace-empty"><h2>We couldn’t load your favorites.</h2><p>Please refresh the page and try again.</p></div>
        ) : listings.length === 0 ? (
          <div className="marketplace-empty">
            <div className="dashboard-empty-icon">♡</div>
            <h2>No favorites yet.</h2>
            <p>Save offers you like by selecting the heart on a listing.</p>
            <Link className="btn" href="/marketplace">Explore listings</Link>
          </div>
        ) : (
          <div className="marketplace-grid">
            {listings.map((listing) => (
              <article className="marketplace-card" key={listing.id}>
                <SavedListingButton listingId={listing.id} initialSaved />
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
                  <p className="marketplace-card-seller">By {listing.profiles?.username ? <Link href={"/sellers/" + listing.profiles.username}>{listing.profiles.display_name || "Goldanki seller"}</Link> : listing.profiles?.display_name || "Goldanki seller"}</p>
                  <div className="marketplace-card-bottom">
                    <strong>{formatListingPrice(listing.price, listing.currency, listing.is_price_negotiable)}</strong>
                    <Link href={`/marketplace/${listing.slug}`}>View offer ↗</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
