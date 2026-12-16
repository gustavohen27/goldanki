import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "@/app/components/account-menu";
import SiteNavigation from "@/app/components/site-navigation";
import ListingActions from "@/app/components/listing-actions";
import { formatListingPrice } from "@/lib/format-listing-price";
import { MODERATOR_EMAILS } from "@/lib/moderation";

type Listing = { id: string; slug: string; title: string; price: number | null; currency: string; status: string; kind: string; created_at: string; listing_images: { storage_path: string; sort_order: number }[] };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string; profile_error?: string; deleted?: string; moderated_edit?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  if (authError || !authData?.claims?.sub) redirect("/login");

  const userId = authData.claims.sub;
  const email = typeof authData.claims.email === "string" ? authData.claims.email : "Account";
  const [{ data: listingsData }, { data: sellerProfile }] = await Promise.all([
    supabase.from("listings").select("id, slug, title, price, currency, status, kind, created_at, listing_images(storage_path, sort_order)").eq("seller_id", userId).order("created_at", { ascending: false }),
    supabase.from("profiles").select("username").eq("id", userId).maybeSingle(),
  ]);
  const listings = (listingsData ?? []) as Listing[];
  const activeCount = listings.filter((listing) => listing.status === "published").length;
  const moderatedRemovedListings = listings.filter((listing) => listing.status === "removed");
  const visibleListings = listings.filter((listing) => listing.status !== "removed");

  return (
    <main className="account-page account-page-wide">
      <div className="account-dashboard">
        <header className="dashboard-header">
          <Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
          <SiteNavigation />
          <AccountMenu />
        </header>
        <div className="dashboard-welcome">
          <div><div className="eyebrow">Seller dashboard</div><h1>Your marketplace.</h1><p>Signed in as <strong>{email}</strong></p></div>
          <div className="dashboard-actions"><Link className="btn" href="/account/listings/new">Create listing <span aria-hidden="true">＋</span></Link>{sellerProfile?.username && <Link className="btn btn-outline" href={"/sellers/" + sellerProfile.username + "?edit=1"}>Edit profile</Link>}{MODERATOR_EMAILS.includes(email.trim().toLowerCase() as (typeof MODERATOR_EMAILS)[number]) && <Link className="btn btn-outline" href="/admin/moderation">Moderation</Link>}</div>
        </div>
        {params.created === "1" && <p className="dashboard-alert success">Your listing has been published.</p>}{params.deleted === "1" && <p className="dashboard-alert success">Your listing has been removed.</p>}{params.moderated_edit === "1" && <p className="dashboard-alert success">Your changes were saved. This listing remains removed by moderation and was not republished.</p>}
        {params.error && <p className="dashboard-alert">{params.error}</p>}
        {params.profile_error && <p className="dashboard-alert">{params.profile_error}</p>}
        <div className="dashboard-stats">
          <div className="dashboard-stat"><span>Active listings</span><strong>{activeCount} <small>/ 3</small></strong></div>
          <div className="dashboard-stat"><span>Total listings</span><strong>{listings.length}</strong></div>
          <div className="dashboard-stat"><span>Remaining active slots</span><strong>{Math.max(0, 3 - activeCount)}</strong></div>
        </div>
        <section className="dashboard-listings">
          <div className="dashboard-section-heading"><div><div className="eyebrow">Your offers</div><h2>Listings</h2></div></div>
          {visibleListings.length === 0 ? <div className="dashboard-empty"><div className="dashboard-empty-icon">◈</div><h3>Your first listing starts here.</h3><p>Show people what you sell or the services you offer.</p><Link className="btn" href="/account/listings/new">Create your first listing</Link></div> : (
            <div className="listing-table">{visibleListings.map((listing) => <article className="listing-row" key={listing.id}><div className="listing-row-main">{listing.listing_images?.length ? <img className="listing-row-image" src={supabase.storage.from("listing-images").getPublicUrl([...listing.listing_images].sort((a, b) => a.sort_order - b.sort_order)[0].storage_path).data.publicUrl} alt="" /> : null}<div className="listing-row-text"><strong>{listing.title}</strong><span>{listing.kind === "service" ? "Service" : "Product"} · {new Date(listing.created_at).toLocaleDateString("en-GB")}</span></div></div><div className="listing-row-price">{listing.price === null ? "Contact for price" : formatListingPrice(listing.price, listing.currency)}</div><span className={"listing-status status-" + listing.status}>{listing.status}</span><ListingActions listingId={listing.id} slug={listing.slug} status={listing.status} /></article>)}</div>
          )}
        </section>
        {moderatedRemovedListings.length > 0 && (
          <section className="dashboard-listings moderated-removed-listings">
            <div className="dashboard-section-heading">
              <div><div className="eyebrow">Moderation</div><h2>Removed by moderation</h2></div>
            </div>
            <p className="moderated-removed-notice">
              These listings are no longer visible in the marketplace and do not count toward your active listing limit.
            </p>
            <div className="listing-table">
              {moderatedRemovedListings.map((listing) => (
                <article className="listing-row" key={listing.id}>
                  <div className="listing-row-main">
                    {listing.listing_images?.length ? <img className="listing-row-image" src={supabase.storage.from("listing-images").getPublicUrl([...listing.listing_images].sort((a, b) => a.sort_order - b.sort_order)[0].storage_path).data.publicUrl} alt="" /> : null}
                    <div className="listing-row-text">
                      <strong>{listing.title}</strong>
                      <span>{listing.kind === "service" ? "Service" : "Product"} · {new Date(listing.created_at).toLocaleDateString("en-GB")}</span>
                    </div>
                  </div>
                  <div className="listing-row-price">{listing.price === null ? "Contact for price" : formatListingPrice(listing.price, listing.currency)}</div>
                  <span className="listing-status status-removed">Removed</span>
                  <ListingActions listingId={listing.id} slug={listing.slug} status={listing.status} />
                </article>
              ))}
            </div>
          </section>
        )}
        <Link className="auth-back" href="/marketplace">← Back to marketplace</Link>
      </div>
    </main>
  );
}
