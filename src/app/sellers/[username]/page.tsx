import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Profile = { id: string; display_name: string; username: string; bio: string | null; city: string | null; state: string | null; country: string; avatar_path: string | null };
type Listing = { id: string; title: string; slug: string; kind: string; product_format: string | null; price: number | null; currency: string; categories: { name: string } | null };

export default async function PublicSellerPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, display_name, username, bio, city, state, country, avatar_path").eq("username", username.toLowerCase()).maybeSingle();
  if (!data) notFound();
  const profile = data as Profile;
  const [{ data: listingsData }, { data: contactsData }] = await Promise.all([
    supabase.from("listings").select("id, title, slug, kind, product_format, price, currency, categories(name)").eq("seller_id", profile.id).eq("status", "published").order("published_at", { ascending: false }),
    supabase.from("seller_public_contacts").select("contact_whatsapp, contact_telegram, contact_email").eq("seller_id", profile.id).maybeSingle(),
  ]);
  const listings = (listingsData ?? []) as unknown as Listing[];
  const contacts = contactsData as { contact_whatsapp: string | null; contact_telegram: string | null; contact_email: string | null } | null;
  const location = [profile.city, profile.state, profile.country].filter(Boolean).join(", ");
  const avatarUrl = profile.avatar_path ? supabase.storage.from("seller-avatars").getPublicUrl(profile.avatar_path).data.publicUrl : null;
  const whatsapp = contacts?.contact_whatsapp ?? null;
  const telegram = contacts?.contact_telegram ?? null;
  const contactEmail = contacts?.contact_email ?? null;

  return (
    <main className="marketplace-page">
      <header className="site-header"><div className="container header-inner"><Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link><nav className="nav"><Link href="/marketplace">Marketplace</Link><Link href="/#categories">Categories</Link></nav><div className="header-actions"><Link className="text-link" href="/login">Sign in</Link><Link className="btn" href="/account/listings/new">Start selling</Link></div></div></header>
      <section className="marketplace-intro"><div className="container"><div className="eyebrow">Seller profile</div><div className="seller-profile-heading">{avatarUrl ? <img className="seller-profile-avatar" src={avatarUrl} alt="" /> : <div className="seller-profile-avatar seller-profile-avatar-placeholder">{profile.display_name.slice(0, 1).toUpperCase()}</div>}<div><h1>{profile.display_name}</h1><p>@{profile.username}{location ? " · " + location : ""}</p></div></div>{profile.bio && <p className="seller-profile-bio">{profile.bio}</p>}
        {(whatsapp || telegram || contactEmail) && <div className="seller-public-contacts"><strong>Contact this seller</strong>{whatsapp && <a href={"https://wa.me/" + whatsapp.replace(/\D/g, "")} target="_blank" rel="noreferrer">WhatsApp</a>}{telegram && <a href={"https://t.me/" + telegram.replace(/^@/, "")} target="_blank" rel="noreferrer">Telegram</a>}{contactEmail && <a href={"mailto:" + contactEmail}>Email</a>}</div>}
      </div></section>
      <section className="container marketplace-content"><div className="section-heading"><div><div className="eyebrow">Seller&apos;s offers</div><h2>Published listings</h2></div><span className="marketplace-result-count">{listings.length} listings</span></div>
        {listings.length ? <div className="marketplace-grid">{listings.map(item => <article className="marketplace-card" key={item.id}><div className="marketplace-card-art"><span className="marketplace-card-symbol">{item.kind === "service" ? "✳" : item.product_format === "digital" ? "◈" : "▱"}</span><small className="marketplace-card-type">{item.categories?.name ?? "Listing"}</small></div><div className="marketplace-card-body"><h2><Link href={"/marketplace/" + item.slug}>{item.title}</Link></h2><p className="marketplace-card-seller">{profile.display_name}</p><div className="marketplace-card-bottom"><strong>{item.price === null ? "Contact for price" : new Intl.NumberFormat("pt-BR", { style: "currency", currency: item.currency }).format(item.price)}</strong><Link href={"/marketplace/" + item.slug}>View offer ↗</Link></div></div></article>)}</div> : <div className="marketplace-empty"><h2>No published listings yet.</h2><p>This seller has not published any offers.</p></div>}
      </section>
    </main>
  );
}
