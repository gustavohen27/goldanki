"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

const allowedPayments = new Set(["bitcoin", "pix", "bank_transfer", "cash", "other"]);
const allowedCurrencies = new Set(["BRL", "USD", "EUR", "BTC"]);
const MAX_LISTING_IMAGES = 5;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

async function getValidatedImageExtension(file: File): Promise<string | null> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg" && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  if (file.type === "image/png" && bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10") return "png";
  if (file.type === "image/webp" && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

export async function updateListing(formData: FormData) {
  const listingId = String(formData.get("listing_id") ?? "").trim();
  if (!listingId || listingId.length > 80) redirect("/account?error=Invalid%20listing");

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, sellerId))) redirect("/legal-acceptance?next=%2Faccount");

  const { data: current } = await supabase.from("listings").select("id, slug, status").eq("id", listingId).eq("seller_id", sellerId).maybeSingle();
  if (!current) redirect("/account?error=" + encodeURIComponent("This listing is unavailable or you do not have permission to edit it."));

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "");
  const rawPrice = String(formData.get("price") ?? "").trim();
  const currency = String(formData.get("currency") ?? "BRL").trim().toUpperCase();
  const paymentMethods = [...new Set(formData.getAll("payment_methods").map(String).filter((value) => allowedPayments.has(value)))];
  const showBitcoinWallet = formData.get("show_bitcoin_wallet") === "on";
  const city = String(formData.get("city") ?? "").trim();
  const region = String(formData.get("state") ?? "").trim();
  const keptPaths = formData.getAll("kept_image_paths").map(String);
  const newFiles = formData.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);

  if (!allowedCurrencies.has(currency)) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Choose a supported price currency."));
  if (city.length > 80 || region.length > 80) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("City and state must contain no more than 80 characters each."));
  if (title.length < 5 || title.length > 100) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("The title must contain between 5 and 100 characters."));
  if (description.length < 20 || description.length > 10000) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("The description must contain between 20 and 10,000 characters."));
  const { data: category } = await supabase.from("categories").select("slug").eq("id", categoryId).eq("is_active", true).maybeSingle();
  if (!category) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Choose a valid category."));
  const kind = category.slug === "services" ? "service" : "product";
  const productFormat = category.slug === "digital-products" ? "digital" : "physical";
  const condition = kind === "service" ? "not_applicable" : productFormat === "digital" ? "new" : String(formData.get("condition") ?? "new");
  if (kind === "product" && !["new", "used", "not_applicable"].includes(condition)) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Choose a valid product condition."));

  const normalizedPrice = rawPrice.replace(",", ".");
  if (rawPrice && ((rawPrice.includes(",") && rawPrice.includes(".")) || (rawPrice.match(/[,.]/g)?.length ?? 0) > 1)) {
    redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent(currency === "BTC" ? "Enter a valid Bitcoin price with up to 8 decimal places." : "Enter a valid price with up to 2 decimal places."));
  }
  const decimalPlaces = normalizedPrice.split(".")[1]?.length ?? 0;
  if (normalizedPrice && (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalizedPrice) || !Number.isFinite(Number(normalizedPrice)) || Number(normalizedPrice) < 0 || decimalPlaces > (currency === "BTC" ? 8 : 2))) {
    redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent(currency === "BTC" ? "Enter a valid Bitcoin price with up to 8 decimal places." : "Enter a valid price with up to 2 decimal places."));
  }
  if (paymentMethods.length === 0) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Select at least one payment method."));
  if (showBitcoinWallet && !paymentMethods.includes("bitcoin")) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Select Bitcoin as a payment method to display your Bitcoin address."));

  const { data: oldImages, error: oldImagesError } = await supabase.from("listing_images").select("id, storage_path, sort_order").eq("listing_id", listingId).eq("seller_id", sellerId).order("sort_order");
  if (oldImagesError) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("We could not load your listing photos. Please try again."));
  const existingImages = oldImages ?? [];
  const existingPaths = new Set(existingImages.map((image) => image.storage_path));
  if (keptPaths.some((path) => !existingPaths.has(path)) || new Set(keptPaths).size !== keptPaths.length) {
    redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("The selected listing photos are invalid. Reload and try again."));
  }
  if (keptPaths.length + newFiles.length > MAX_LISTING_IMAGES) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("You can have up to five images per listing."));
  for (const file of newFiles) {
    if (file.size > MAX_IMAGE_SIZE) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Each listing image must be 2 MB or smaller."));
    if (!(await getValidatedImageExtension(file))) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Use valid JPG, PNG, or WebP images only."));
  }

  let bitcoinAddress: string | null = null;
  if (showBitcoinWallet) {
    const { data: wallet } = await supabase.from("seller_private_wallets").select("bitcoin_address").eq("seller_id", sellerId).maybeSingle();
    if (!wallet?.bitcoin_address) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Add your Bitcoin receiving address in Seller settings before displaying it on a listing."));
    bitcoinAddress = wallet.bitcoin_address;
  }

  const uploadedPaths: string[] = [];
  const insertedImageIds: string[] = [];
  const newImageRows: { listing_id: string; seller_id: string; storage_path: string; alt_text: string; sort_order: number }[] = [];
  const usedSortOrders = new Set(
    existingImages
      .filter((image) => keptPaths.includes(image.storage_path))
      .map((image) => image.sort_order)
  );
  const availableSortOrders = [0, 1, 2, 3, 4].filter((order) => !usedSortOrders.has(order));
  for (const [index, file] of newFiles.entries()) {
    const extension = await getValidatedImageExtension(file);
    if (!extension) continue;
    const storagePath = sellerId + "/" + listingId + "/" + crypto.randomUUID() + "." + extension;
    const { error } = await supabase.storage.from("listing-images").upload(storagePath, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (error) {
      if (uploadedPaths.length) await supabase.storage.from("listing-images").remove(uploadedPaths);
      redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("We could not upload your photos. Try smaller JPG, PNG, or WebP files."));
    }
    uploadedPaths.push(storagePath);
    newImageRows.push({ listing_id: listingId, seller_id: sellerId, storage_path: storagePath, alt_text: title, sort_order: availableSortOrders[index] });
  }

  if (newImageRows.length) {
    const { data: inserted, error } = await supabase.from("listing_images").insert(newImageRows).select("id");
    if (error) {
      if (uploadedPaths.length) await supabase.storage.from("listing-images").remove(uploadedPaths);
      redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("We could not save the new photos. Please try again."));
    }
    insertedImageIds.push(...(inserted ?? []).map((row) => row.id));
  }

  const { error: updateError } = await supabase.from("listings").update({
    category_id: categoryId, title, description, kind,
    product_format: kind === "product" ? productFormat : null,
    condition,
    price: normalizedPrice ? Number(normalizedPrice) : null,
    currency, is_price_negotiable: !rawPrice,
    accepted_payment_methods: paymentMethods,
    city: city || null, state: region || null, country: "BR",
    updated_at: new Date().toISOString(),
  }).eq("id", listingId).eq("seller_id", sellerId);

  if (updateError) {
    if (insertedImageIds.length) await supabase.from("listing_images").delete().in("id", insertedImageIds);
    if (uploadedPaths.length) await supabase.storage.from("listing-images").remove(uploadedPaths);
    redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("We couldn't update this listing. Please try again."));
  }

  const removedImages = existingImages.filter((image) => !keptPaths.includes(image.storage_path));
  if (removedImages.length) {
    const { error: imageRowsError } = await supabase.from("listing_images").delete().in("id", removedImages.map((image) => image.id));
    if (imageRowsError) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Your listing was updated, but the removed photo records could not be cleaned up. Please retry."));
    const { error: storageError } = await supabase.storage.from("listing-images").remove(removedImages.map((image) => image.storage_path));
    if (storageError) redirect("/account/listings/" + listingId + "/edit?error=" + encodeURIComponent("Your listing was updated, but some old photo files could not be deleted."));
  }

  if (bitcoinAddress) {
    const { error } = await supabase.from("listing_bitcoin_wallets").upsert({ listing_id: listingId, seller_id: sellerId, bitcoin_address: bitcoinAddress }, { onConflict: "listing_id" });
    if (error) redirect("/marketplace/" + current.slug + "?edit_error=wallet");
  } else {
    const { error } = await supabase.from("listing_bitcoin_wallets").delete().eq("listing_id", listingId).eq("seller_id", sellerId);
    if (error) redirect("/marketplace/" + current.slug + "?edit_error=wallet");
  }

  if (current.status === "removed") redirect("/account?moderated_edit=1");
  redirect("/marketplace/" + current.slug + "?updated=1");
}
