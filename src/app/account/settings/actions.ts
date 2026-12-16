"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

function fail(message: string): never {
  redirect("/account/settings?error=" + encodeURIComponent(message));
}

export async function saveSellerSettings(formData: FormData) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, sellerId))) redirect("/legal-acceptance?next=%2Faccount");

  const displayName = String(formData.get("display_name") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const bio = String(formData.get("bio") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const country = String(formData.get("country") ?? "Brazil").trim();
  const whatsapp = String(formData.get("contact_whatsapp") ?? "").trim();
  const telegram = String(formData.get("contact_telegram") ?? "").trim();
  const email = String(formData.get("contact_email") ?? "").trim();
  const bitcoinAddress = String(formData.get("bitcoin_address") ?? "").trim();

  if (displayName.length < 2 || displayName.length > 60) fail("Display name must contain 2 to 60 characters.");
  if (!/^[a-z0-9_]{3,24}$/.test(username)) fail("Username must contain 3 to 24 lowercase letters, numbers, or underscores.");
  if (bio.length > 500) fail("Bio must contain no more than 500 characters.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter a valid contact email.");
  if (bitcoinAddress && !/^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(bitcoinAddress)) {
    fail("Enter a valid Bitcoin on-chain receiving address.");
  }

  const avatar = formData.get("avatar");
  if (avatar instanceof File && avatar.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(avatar.type) || avatar.size > 2 * 1024 * 1024) {
      fail("Profile photo must be JPG, PNG, or WebP and no larger than 2 MB.");
    }
    const { error: uploadError } = await supabase.storage.from("seller-avatars").upload(
      sellerId + "/avatar",
      avatar,
      { upsert: true, contentType: avatar.type, cacheControl: "3600" }
    );
    if (uploadError) fail("We couldn't upload your profile photo. Please try again.");
    const { error: avatarError } = await supabase.from("profiles").update({ avatar_path: sellerId + "/avatar" }).eq("id", sellerId);
    if (avatarError) fail("Your photo was uploaded, but the profile could not be updated.");
  }

  const { error: profileError } = await supabase.from("profiles").update({
    display_name: displayName, username, bio: bio || null,
    city: city || null, state: state || null, country: country || "Brazil",
  }).eq("id", sellerId);
  if (profileError) {
    if (profileError.code === "23505") fail("That username is already taken.");
    fail("We couldn't save your public profile. Please try again.");
  }

  if (bitcoinAddress) {
    const { error } = await supabase.from("seller_private_wallets").upsert({
      seller_id: sellerId, bitcoin_address: bitcoinAddress, updated_at: new Date().toISOString(),
    }, { onConflict: "seller_id" });
    if (error) fail("Your profile was saved, but the Bitcoin wallet could not be saved.");
  } else {
    const { error } = await supabase.from("seller_private_wallets").delete().eq("seller_id", sellerId);
    if (error) fail("Your profile was saved, but the Bitcoin wallet could not be updated.");
  }

  if (bitcoinAddress) {
    const { error } = await supabase.from("listing_bitcoin_wallets").update({
      bitcoin_address: bitcoinAddress, updated_at: new Date().toISOString(),
    }).eq("seller_id", sellerId);
    if (error) fail("Your wallet was saved, but existing public listing addresses could not be synchronized.");
  } else {
    const { error } = await supabase.from("listing_bitcoin_wallets").delete().eq("seller_id", sellerId);
    if (error) fail("Your wallet was cleared, but existing listing addresses could not be hidden.");
  }

  const { error: privateError } = await supabase.from("seller_private_contacts").upsert({
    seller_id: sellerId,
    contact_whatsapp: whatsapp || null,
    contact_telegram: telegram || null,
    contact_email: email || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "seller_id" });
  if (privateError) fail("Your profile was saved, but private contact details could not be saved.");

  const publicContacts = {
    seller_id: sellerId,
    contact_whatsapp: formData.get("show_whatsapp") === "on" ? whatsapp : null,
    contact_telegram: formData.get("show_telegram") === "on" ? telegram : null,
    contact_email: formData.get("show_email") === "on" ? email : null,
    updated_at: new Date().toISOString(),
  };

  if (publicContacts.contact_whatsapp || publicContacts.contact_telegram || publicContacts.contact_email) {
    const { error } = await supabase.from("seller_public_contacts").upsert(publicContacts, { onConflict: "seller_id" });
    if (error) fail("Profile and private contacts were saved, but public contact settings could not be updated.");
  } else {
    const { error } = await supabase.from("seller_public_contacts").delete().eq("seller_id", sellerId);
    if (error) fail("Profile and private contacts were saved, but public contact settings could not be updated.");
  }

  redirect("/account/settings?saved=1");
}
