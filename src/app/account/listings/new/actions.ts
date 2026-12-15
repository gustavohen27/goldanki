"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const allowedPayments = new Set(["bitcoin", "pix", "bank_transfer", "cash", "other"]);
const allowedCurrencies = new Set(["BRL", "USD", "EUR", "BTC"]);
type ListingActionState = { error: string; paymentMethods?: string[]; showBitcoinWallet?: boolean } | null;
function fail(message: string, paymentMethods: string[] = [], showBitcoinWallet = false): ListingActionState { return { error: message, paymentMethods, showBitcoinWallet }; }

export async function createListing(_previousState: ListingActionState, formData: FormData): Promise<ListingActionState> {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "");
  const rawPrice = String(formData.get("price") ?? "").trim();
  const currency = String(formData.get("currency") ?? "BRL").trim().toUpperCase();
  const paymentMethods = formData.getAll("payment_methods").map(String).filter((value) => allowedPayments.has(value));
  const showBitcoinWallet = formData.get("show_bitcoin_wallet") === "on";
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();

  if (!allowedCurrencies.has(currency)) return fail("Choose a supported price currency.", paymentMethods, showBitcoinWallet);
  if (city.length > 80 || state.length > 80) return fail("City and state must contain no more than 80 characters each.", paymentMethods, showBitcoinWallet);
  if (title.length < 5 || title.length > 100) return fail("The title must contain between 5 and 100 characters.", paymentMethods, showBitcoinWallet);
  if (description.length < 20 || description.length > 10000) return fail("The description must contain between 20 and 10,000 characters.", paymentMethods, showBitcoinWallet);
  if (!categoryId) return fail("Choose a category.", paymentMethods, showBitcoinWallet);
  const { data: category } = await supabase.from("categories").select("slug").eq("id", categoryId).eq("is_active", true).maybeSingle();
  if (!category) return fail("Choose a valid category.", paymentMethods, showBitcoinWallet);
  const kind = category.slug === "services" ? "service" : "product";
  const productFormat = category.slug === "digital-products" ? "digital" : "physical";
  const condition = kind === "service"
    ? "not_applicable"
    : productFormat === "digital"
      ? "new"
      : String(formData.get("condition") ?? "new");
  if (kind === "product" && !["new", "used", "not_applicable"].includes(condition)) return fail("Choose a valid product condition.", paymentMethods, showBitcoinWallet);
  const normalizedPrice = rawPrice.replace(",", ".");
  if (rawPrice && ((rawPrice.includes(",") && rawPrice.includes(".")) || (rawPrice.match(/[,\.]/g)?.length ?? 0) > 1)) {
    return fail(currency === "BTC" ? "Enter a valid Bitcoin price with up to 8 decimal places." : "Enter a valid price with up to 2 decimal places.", paymentMethods, showBitcoinWallet);
  }
  if (normalizedPrice) {
    const decimalPlaces = normalizedPrice.split(".")[1]?.length ?? 0;
    const maxDecimals = currency === "BTC" ? 8 : 2;
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalizedPrice) || !Number.isFinite(Number(normalizedPrice)) || Number(normalizedPrice) < 0 || decimalPlaces > maxDecimals) {
      return fail(currency === "BTC" ? "Enter a valid Bitcoin price with up to 8 decimal places." : "Enter a valid price with up to 2 decimal places.", paymentMethods, showBitcoinWallet);
    }
  }
  if (paymentMethods.length === 0) return fail("Select at least one payment method.", paymentMethods, showBitcoinWallet);
  if (showBitcoinWallet && !paymentMethods.includes("bitcoin")) {
    return fail("Select Bitcoin as a payment method to display your Bitcoin address.", paymentMethods, showBitcoinWallet);
  }
  let bitcoinAddress: string | null = null;
  if (showBitcoinWallet) {
    const { data: wallet } = await supabase.from("seller_private_wallets").select("bitcoin_address").eq("seller_id", sellerId).maybeSingle();
    if (!wallet?.bitcoin_address) return fail("Add your Bitcoin receiving address in Seller settings before displaying it on a listing.", paymentMethods, showBitcoinWallet);
    bitcoinAddress = wallet.bitcoin_address;
  }

  const slugBase = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
  const slug = (slugBase || "listing") + "-" + crypto.randomUUID().slice(0, 8);
  const { data: insertedListing, error } = await supabase.from("listings").insert({
    seller_id: sellerId, category_id: categoryId, title, slug, description, kind,
    product_format: kind === "product" ? productFormat : null,
    condition,
    price: normalizedPrice ? Number(normalizedPrice) : null, currency,
    is_price_negotiable: !rawPrice, accepted_payment_methods: paymentMethods,
    city: city || null, state: state || null, country: "BR",
    status: "published", published_at: new Date().toISOString(),
  }).select("id").single();

  if (error) {
    if (error.message.includes("three active listings")) return fail("You have reached the limit of three active listings. Pause or remove one before publishing another.", paymentMethods, showBitcoinWallet);
    return fail("We couldn't publish this listing. Please check the information and try again.", paymentMethods, showBitcoinWallet);
  }
  if (!insertedListing) return fail("We couldn't confirm the new listing. Please try again.", paymentMethods, showBitcoinWallet);

  if (bitcoinAddress) {
    const { error: walletError } = await supabase.from("listing_bitcoin_wallets").insert({
      listing_id: insertedListing.id,
      seller_id: sellerId,
      bitcoin_address: bitcoinAddress,
    });
    if (walletError) {
      await supabase.from("listings").delete().eq("slug", slug).eq("seller_id", sellerId);
      return fail("The listing could not be published because the Bitcoin address was not accepted. Check the address and try again.", paymentMethods, showBitcoinWallet);
    }
  }
  redirect("/account?created=1");
}
