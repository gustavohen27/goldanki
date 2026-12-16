import Link from "next/link";
import BrandLogo from "@/app/components/brand-logo";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ListingCreateForm from "@/app/account/listings/new/listing-create-form";

type Category = { id: string; name: string; slug: string };
type ListingEditData = {
  id: string; title: string; description: string; category_id: string;
  price: number | null; currency: string; accepted_payment_methods: string[];
  city: string | null; state: string | null; condition: string;
  listing_images: { storage_path: string; alt_text: string | null; sort_order: number }[];
};

export default async function EditListingPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");

  const [{ data: rawListing }, { data: categories }, { data: wallet }] = await Promise.all([
    supabase.from("listings").select("id, title, description, category_id, price, currency, accepted_payment_methods, city, state, condition, listing_images(storage_path, alt_text, sort_order)").eq("id", id).eq("seller_id", sellerId).maybeSingle(),
    supabase.from("categories").select("id, name, slug").eq("is_active", true).order("sort_order"),
    supabase.from("listing_bitcoin_wallets").select("bitcoin_address").eq("listing_id", id).eq("seller_id", sellerId).maybeSingle(),
  ]);
  if (!rawListing) notFound();
  const listing = rawListing as unknown as ListingEditData;
  const imageItems = [...(listing.listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((image) => ({
    storagePath: image.storage_path,
    url: supabase.storage.from("listing-images").getPublicUrl(image.storage_path).data.publicUrl,
    alt: image.alt_text || listing.title,
  }));

  return (
    <main className="account-page">
      <div className="auth-card listing-form-card">
        <div className="auth-brand-row"><BrandLogo className="auth-brand" /><div className="eyebrow">Seller dashboard</div></div>
        <h1>Edit your listing.</h1>
        <p className="auth-intro">Update your offer. Your listing link and favorites will stay the same.</p>
        {query.error && <p className="dashboard-alert" role="alert">{query.error}</p>}
        <ListingCreateForm categories={(categories ?? []) as Category[]} mode="edit" listing={{
          id: listing.id, title: listing.title, description: listing.description,
          categoryId: listing.category_id, price: listing.price === null ? "" : String(listing.price),
          currency: listing.currency, paymentMethods: listing.accepted_payment_methods ?? [],
          city: listing.city ?? "", state: listing.state ?? "", condition: listing.condition,
          showBitcoinWallet: Boolean(wallet?.bitcoin_address), images: imageItems,
        }} />
        <Link className="auth-back" href="/account">← Back to dashboard</Link>
      </div>
    </main>
  );
}
