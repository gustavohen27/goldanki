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
  const kind = String(formData.get("kind") ?? "product");
  const productFormat = String(formData.get("product_format") ?? "physical");
  const condition = String(formData.get("condition") ?? "new");
  const rawPrice = String(formData.get("price") ?? "").trim();
  const paymentMethods = formData.getAll("payment_methods").map(String).filter((value) => allowedPayments.has(value));

  if (title.length < 5 || title.length > 100) fail("The title must contain between 5 and 100 characters.");
  if (description.length < 20 || description.length > 10000) fail("The description must contain between 20 and 10,000 characters.");
  if (!["product", "service"].includes(kind)) fail("Choose a valid offer type.");
  if (kind === "product" && !["physical", "digital"].includes(productFormat)) fail("Choose a valid product format.");
  if (kind === "product" && !["new", "used"].includes(condition)) fail("Choose a valid product condition.");
  if (!categoryId) fail("Choose a category.");
  if (rawPrice && (!Number.isFinite(Number(rawPrice)) || Number(rawPrice) < 0)) fail("Enter a valid non-negative price.");
  if (paymentMethods.length === 0) fail("Select at least one payment method.");

  const slugBase = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
  const slug = (slugBase || "listing") + "-" + crypto.randomUUID().slice(0, 8);
  const { error } = await supabase.from("listings").insert({
    seller_id: sellerId, category_id: categoryId, title, slug, description, kind,
    product_format: kind === "product" ? productFormat : null,
    condition: kind === "product" ? condition : "not_applicable",
    price: rawPrice ? Number(rawPrice) : null, currency: "BRL",
    is_price_negotiable: !rawPrice, accepted_payment_methods: paymentMethods,
    status: "published", published_at: new Date().toISOString(),
  });

  if (error) {
    if (error.message.includes("five active listings")) fail("You have reached the limit of five active listings. Pause or remove one before publishing another.");
    fail("We couldn't publish this listing. Please check the information and try again.");
  }
  redirect("/account?created=1");
}
