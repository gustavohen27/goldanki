import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "@/app/components/account-menu";
import SiteNavigation from "@/app/components/site-navigation";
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
  created_at: string;
  categories: { name: string; slug: string } | null;
  profiles: { id: string; display_name: string; username: string | null } | null;
  listing_images: { storage_path: string; sort_order: number }[];
};

const categories = [
  { icon: "◈", title: "Digital products", count: "Creative files, guides & more", href: "/marketplace?category=digital-products" },
  { icon: "✳", title: "Physical goods", count: "Find something worth keeping", href: "/marketplace?category=physical-goods" },
  { icon: "⌘", title: "Services", count: "Skills, talent & expertise", href: "/marketplace?category=services" },
  { icon: "₿", title: "Bitcoin-friendly", count: "Explore peer-to-peer offers", href: "/marketplace" }
];

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select(`
      id, title, slug, kind, product_format, condition, price, currency,
      is_price_negotiable, created_at,
      categories(name, slug),
      profiles!listings_seller_id_fkey(id, display_name, username),
      listing_images(storage_path, sort_order)
    `)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(3);

  const listings = (data ?? []) as unknown as Listing[];

  return (
    <main>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/" aria-label="Goldanki home"><span className="brand-mark">₿</span>goldanki</Link>
          <SiteNavigation />
          <AccountMenu />
        </div>
      </header>

      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">A marketplace without borders</div>
              <h1>Buy freely.<br /><span>Sell your way.</span></h1>
              <p className="hero-copy">Discover unique products, digital creations and services. Connect directly with people and make every deal your own.</p>
              <div className="hero-buttons"><Link className="btn" href="/marketplace">Explore marketplace <span aria-hidden="true">↗</span></Link><Link className="text-link" href="#how-it-works">How it works →</Link></div>
              <div className="hero-note">Defiatize. A new way to buy and sell.</div>
            </div>
            <div className="hero-art" aria-label="Goldanki marketplace illustration">
              <div className="art-circle" />
              <div className="floating-tag tag-one">✦ YOUR NEXT GREAT FIND</div>
              <div className="art-card"><div className="art-card-top"><span>GOLDANKI MARKETPLACE</span><span>₿</span></div><div className="art-product">◈</div><div className="art-card-bottom">Made to be found.</div></div><div className="floating-tag tag-two">₿ PEER-TO-PEER BY DESIGN</div>
            </div>
          </div>
          <form className="search-wrap" action="/marketplace" method="get">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input aria-label="Search marketplace" name="q" placeholder="What are you looking for?" />
            <button className="btn" type="submit">Search</button>
          </form>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">Explore your interests</div><h2>One place. Many possibilities.</h2><p>Find what you need, or share what you create.</p></div><Link className="view-all" href="/marketplace">Browse all offers ↗</Link></div>
          <div className="category-grid">
            {categories.map((category) => <Link className="category-card" href={category.href} key={category.title}><div className="category-icon">{category.icon}</div><strong>{category.title}</strong><span>{category.count}</span></Link>)}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="marketplace">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">Recently published</div><h2>Discover something good.</h2><p>Real offers published by the Goldanki community.</p></div><Link className="view-all" href="/marketplace">See all listings ↗</Link></div>
          {listings.length === 0 ? (
            <div className="marketplace-empty"><h2>The marketplace is getting started.</h2><p>There are no published offers yet. Be among the first to share what you sell or the services you provide.</p><Link className="btn" href="/account/listings/new">Create the first listing</Link></div>
          ) : (
            <div className="product-grid">
              {listings.map((listing) => {
                const firstImage = [...(listing.listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
                const imageUrl = firstImage ? supabase.storage.from("listing-images").getPublicUrl(firstImage.storage_path).data.publicUrl : null;
                const sellerPath = listing.profiles?.username || listing.profiles?.id;
                return (
                  <article className="product-card" key={listing.id}>
                    <Link className="product-image" href={`/marketplace/${listing.slug}`} aria-label={`View ${listing.title}`}>
                      {imageUrl ? <img className="homepage-listing-image" src={imageUrl} alt={listing.title} /> : <span>{listing.kind === "service" ? "✳" : listing.product_format === "digital" ? "◈" : "▱"}</span>}
                      <small>{listing.kind === "service" ? "SERVICE" : listing.product_format === "digital" ? "DIGITAL" : "PHYSICAL"}</small>
                    </Link>
                    <div className="product-info">
                      <div className="seller">{listing.categories?.name ?? "Listing"}{listing.profiles?.display_name && sellerPath ? <> · <Link href={`/sellers/${sellerPath}`}>{listing.profiles.display_name}</Link></> : null}</div>
                      <h3><Link href={`/marketplace/${listing.slug}`}>{listing.title}</Link></h3>
                      <div className="product-bottom"><div className="price">{formatListingPrice(listing.price, listing.currency, listing.is_price_negotiable)}</div><Link className="homepage-view-offer" href={`/marketplace/${listing.slug}`}>View offer ↗</Link></div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">Simple by design</div><h2>How Goldanki works.</h2><p>A straightforward way to discover offers and connect directly.</p></div></div>
          <div className="how-it-works-grid">
            <article className="how-it-works-card"><span>01</span><div className="trust-icon">⌕</div><h3>Discover an offer</h3><p>Browse digital products, physical goods and services. Open a listing to learn about the offer, price and accepted payment methods.</p></article>
            <article className="how-it-works-card"><span>02</span><div className="trust-icon">↗</div><h3>Contact the seller</h3><p>Visit the seller&apos;s profile and use the contact options they have chosen to make public. Discuss details directly.</p></article>
            <article className="how-it-works-card"><span>03</span><div className="trust-icon">₿</div><h3>Arrange your deal</h3><p>Agree on payment and delivery directly with the seller. You can use a mutually accepted method, including Bitcoin where offered.</p></article>
          </div>
          <p className="how-it-works-disclaimer">Goldanki is a platform for discovering offers and connecting people. Goldanki does not process, hold or guarantee payments or delivery. Always verify the seller, the offer and payment details before completing a transaction.</p>
          <div style={{marginTop:58}} className="cta" id="get-started"><div><h2>Have something to share?</h2><p>Bring your products, ideas and services to Goldanki.</p></div><Link className="btn" href="/account/listings/new">Start selling <span aria-hidden="true">↗</span></Link></div>
        </div>
      </section>

      <footer className="site-footer" id="sign-in"><div className="container footer-inner"><Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link><span>Defiatize. A new way to buy and sell.</span><div className="footer-links"><Link href="#categories">Explore</Link><Link href="#how-it-works">About</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="mailto:goldanki@protonmail.com">Contact</Link></div></div></footer>
    </main>
  );
}
