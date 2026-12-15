"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const allowedPayments = new Set(["bitcoin", "pix", "bank_transfer", "cash", "other"]);
function fail(message: string): never { redirect("/account/listings/new?error=" + encodeURIComponent(message)); }

export async function createListing(formData: FormData) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "");
  const rawPrice = String(formData.get("price") ?? "").trim();
  const paymentMethods = formData.getAll("payment_methods").map(String).filter((value) => allowedPayments.has(value));
  const bitcoinAddress = String(formData.get("bitcoin_address") ?? "").trim();

  if (title.length < 5 || title.length > 100) fail("The title must contain between 5 and 100 characters.");
  if (description.length < 20 || description.length > 10000) fail("The description must contain between 20 and 10,000 characters.");
  if (!categoryId) fail("Choose a category.");
  const { data: category } = await supabase.from("categories").select("slug").eq("id", categoryId).eq("is_active", true).maybeSingle();
  if (!category) fail("Choose a valid category.");
  const kind = category.slug === "services" ? "service" : "product";
  const productFormat = category.slug === "digital-products" ? "digital" : "physical";
  const condition = kind === "service"
    ? "not_applicable"
    : productFormat === "digital"
      ? "new"
      : String(formData.get("condition") ?? "new");
  if (kind === "product" && !["new", "used", "not_applicable"].includes(condition)) fail("Choose a valid product condition.");
  if (rawPrice && (!Number.isFinite(Number(rawPrice)) || Number(rawPrice) < 0)) fail("Enter a valid non-negative price.");
  if (paymentMethods.length === 0) fail("Select at least one payment method.");
  if (bitcoinAddress && (!paymentMethods.includes("bitcoin") || !/^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(bitcoinAddress))) {
    fail("Enter a valid Bitcoin on-chain address and select Bitcoin as a payment method.");
  }

  const slugBase = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
  const slug = (slugBase || "listing") + "-" + crypto.randomUUID().slice(0, 8);
  const { error } = await supabase.from("listings").insert({
    seller_id: sellerId, category_id: categoryId, title, slug, description, kind,
    product_format: kind === "product" ? productFormat : null,
    condition,
    price: rawPrice ? Number(rawPrice) : null, currency: "BRL",
    is_price_negotiable: !rawPrice, accepted_payment_methods: paymentMethods,
    status: "published", published_at: new Date().toISOString(),
  });

  if (error) {
    if (error.message.includes("five active listings")) fail("You have reached the limit of five active listings. Pause or remove one before publishing another.");
    fail("We couldn't publish this listing. Please check the information and try again.");
  }

  if (bitcoinAddress) {
    const { data: createdListing } = await supabase.from("listings").select("id").eq("slug", slug).eq("seller_id", sellerId).single();
    const { error: walletError } = await supabase.from("listing_bitcoin_wallets").insert({
      listing_id: createdListing!.id,
      seller_id: sellerId,
      bitcoin_address: bitcoinAddress,
    });
    if (walletError) {
      await supabase.from("listings").delete().eq("slug", slug).eq("seller_id", sellerId);
      fail("The listing could not be published because the Bitcoin address was not accepted. Check the address and try again.");
    }
  }
  redirect("/account?created=1");
}
