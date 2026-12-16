import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PRIVACY_VERSION, recordLegalAcceptance, TERMS_VERSION } from "@/lib/legal-acceptance";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    (origin && origin !== new URL(request.url).origin)
    || (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none")
  ) {
    return NextResponse.json({ error: "This request is not allowed." }, { status: 403 });
  }

  let body: { accepted?: unknown; termsVersion?: unknown; privacyVersion?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Explicit acceptance is required." }, { status: 400 });
  }

  if (
    body?.accepted !== true
    || body.termsVersion !== TERMS_VERSION
    || body.privacyVersion !== PRIVACY_VERSION
  ) {
    return NextResponse.json({ error: "Please accept the current Terms and Conditions and Privacy Policy." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json(
      { error: "You must be signed in to record acceptance." },
      { status: 401 }
    );
  }

  const { error } = await recordLegalAcceptance(supabase, user.id);

  if (error) {
    return NextResponse.json(
      { error: "We could not save your legal acceptance. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
