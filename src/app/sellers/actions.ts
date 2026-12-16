"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";

function fail(message: string, profileIdentifier = ""): never {
  const destination = profileIdentifier ? "/sellers/" + encodeURIComponent(profileIdentifier) + "?edit=1&error=" : "/account?profile_error=";
  redirect(destination + encodeURIComponent(message));
}

async function hasValidImageSignature(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (file.type === "image/png") return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  if (file.type === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
      && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export async function updateSellerMedia(formData: FormData) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, sellerId))) redirect("/legal-acceptance?next=%2Faccount");
  const { data: mediaProfile } = await supabase.from("profiles").select("username").eq("id", sellerId).maybeSingle();
  const mediaProfileIdentifier = mediaProfile?.username || sellerId;
  const mediaError = (message: string): never => redirect("/sellers/" + encodeURIComponent(mediaProfileIdentifier) + "?edit=1&error=" + encodeURIComponent(message));

  const kind = String(formData.get("image_kind") ?? "");
  const file = formData.get("image");
  if (kind !== "avatar" && kind !== "banner") {
    return mediaError("Choose a valid profile image.");
  }
  if (!(file instanceof File)) {
    return mediaError("Choose a valid profile image.");
  }
  if (file.size === 0) {
    return mediaError("Choose a valid profile image.");
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024
    || !(await hasValidImageSignature(file))) {
    return mediaError("Images must be valid JPG, PNG, or WebP files and no larger than 2 MB.");
  }

  const objectPath = sellerId + "/" + kind;
  const { error: uploadError } = await supabase.storage.from("seller-avatars").upload(
    objectPath, file, { upsert: true, contentType: file.type, cacheControl: "3600" }
  );
  if (uploadError) mediaError("We couldn't upload your " + (kind === "avatar" ? "profile photo." : "profile banner."));

  const column = kind === "avatar" ? "avatar_path" : "banner_path";
  const { error: updateError } = await supabase.from("profiles").update({ [column]: objectPath }).eq("id", sellerId);
  if (updateError) mediaError("The image was uploaded, but the profile could not be updated.");

  const { data: profile } = await supabase.from("profiles").select("username").eq("id", sellerId).maybeSingle();
  redirect("/sellers/" + (profile?.username || sellerId) + "?image_saved=1");
}

export async function saveSellerProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const sellerId = authData?.claims?.sub;
  if (authError || typeof sellerId !== "string") redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, sellerId))) redirect("/legal-acceptance?next=%2Faccount");

  const profileIdentifier = String(formData.get("profile_identifier") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const usernameInput = String(formData.get("username") ?? "").trim().toLowerCase();
  const username = usernameInput || null;
  const bio = String(formData.get("bio") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const country = String(formData.get("country") ?? "Brazil").trim();
  const whatsapp = String(formData.get("contact_whatsapp") ?? "").trim();
  const telegram = String(formData.get("contact_telegram") ?? "").trim();
  const email = String(formData.get("contact_email") ?? "").trim();
  const bitcoinAddress = String(formData.get("bitcoin_address") ?? "").trim();
  const showBitcoinPublicly = formData.get("show_bitcoin_publicly") === "on";

  if (displayName.length < 2 || displayName.length > 60) fail("Display name must contain 2 to 60 characters.", profileIdentifier);
  if (username && !/^[a-z0-9_]{3,24}$/.test(username)) fail("If you choose a username, use 3 to 24 lowercase letters, numbers, or underscores. You can also leave it blank.", profileIdentifier);
  if (bio.length > 500) fail("Bio must contain no more than 500 characters.", profileIdentifier);
  if (city.length > 80 || state.length > 80 || country.length > 80) fail("Location fields must contain no more than 80 characters each.", profileIdentifier);
  if (whatsapp && (!/^[+0-9().\s-]+$/.test(whatsapp) || whatsapp.replace(/\D/g, "").length < 8 || whatsapp.replace(/\D/g, "").length > 15)) {
    fail("Enter a valid WhatsApp number with 8 to 15 digits.", profileIdentifier);
  }
  if (telegram && !/^@?[A-Za-z0-9_]{5,32}$/.test(telegram)) fail("Enter a valid Telegram username (5 to 32 letters, numbers, or underscores).", profileIdentifier);
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) fail("Enter a valid contact email.", profileIdentifier);
  if (bitcoinAddress && !/^(bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[13][123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]{25,34})$/.test(bitcoinAddress)) fail("Enter a valid Bitcoin on-chain receiving address.", profileIdentifier);
  if (showBitcoinPublicly && !bitcoinAddress) fail("Add a Bitcoin receiving address before making it public.", profileIdentifier);

  const uploadImage = async (field: string, objectName: string, label: string) => {
    const file = formData.get(field);
    if (!(file instanceof File) || file.size === 0) return null;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024
      || !(await hasValidImageSignature(file))) {
      fail(label + " must be a valid JPG, PNG, or WebP file and no larger than 2 MB.", profileIdentifier);
    }
    const { error } = await supabase.storage.from("seller-avatars").upload(
      sellerId + "/" + objectName, file,
      { upsert: true, contentType: file.type, cacheControl: "3600" }
    );
    if (error) fail("We couldn't upload your " + label.toLowerCase() + ".", profileIdentifier);
    return sellerId + "/" + objectName;
  };

  const avatarPath = await uploadImage("avatar", "avatar", "Profile photo");
  const bannerPath = await uploadImage("banner", "banner", "Profile banner");
  const profileUpdate: Record<string, string | null> = {
    display_name: displayName, username, bio: bio || null,
    city: city || null, state: state || null, country: country || "Brazil",
  };
  if (avatarPath) profileUpdate.avatar_path = avatarPath;
  if (bannerPath) profileUpdate.banner_path = bannerPath;

  const { error: profileError } = await supabase.from("profiles").update(profileUpdate).eq("id", sellerId);
  if (profileError) {
    if (profileError.code === "23505") fail("That username is already taken.", profileIdentifier);
    fail("We couldn't save your profile.", profileIdentifier);
  }

  const { error: privateError } = await supabase.from("seller_private_contacts").upsert({
    seller_id: sellerId, contact_whatsapp: whatsapp || null,
    contact_telegram: telegram || null, contact_email: email || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "seller_id" });
  if (privateError) fail("Your profile was saved, but private contact details could not be saved.", profileIdentifier);

  const publicContacts = {
    seller_id: sellerId,
    contact_whatsapp: formData.get("show_whatsapp") === "on" ? whatsapp || null : null,
    contact_telegram: formData.get("show_telegram") === "on" ? telegram || null : null,
    contact_email: formData.get("show_email") === "on" ? email || null : null,
    bitcoin_address: showBitcoinPublicly ? bitcoinAddress : null,
    updated_at: new Date().toISOString(),
  };
  if (publicContacts.contact_whatsapp || publicContacts.contact_telegram || publicContacts.contact_email || publicContacts.bitcoin_address) {
    const { error } = await supabase.from("seller_public_contacts").upsert(publicContacts, { onConflict: "seller_id" });
    if (error) fail("Your profile was saved, but public contact settings could not be updated.", profileIdentifier);
  } else {
    const { error } = await supabase.from("seller_public_contacts").delete().eq("seller_id", sellerId);
    if (error) fail("Your profile was saved, but public contact settings could not be updated.", profileIdentifier);
  }

  if (bitcoinAddress) {
    const { error } = await supabase.from("seller_private_wallets").upsert({
      seller_id: sellerId, bitcoin_address: bitcoinAddress, updated_at: new Date().toISOString(),
    }, { onConflict: "seller_id" });
    if (error) fail("Your profile was saved, but the Bitcoin wallet could not be saved.", profileIdentifier);
  } else {
    const { error } = await supabase.from("seller_private_wallets").delete().eq("seller_id", sellerId);
    if (error) fail("Your profile was saved, but the Bitcoin wallet could not be updated.", profileIdentifier);
  }

  redirect("/sellers/" + (username || sellerId) + "?saved=1");
}
