import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    (origin && origin !== new URL(request.url).origin)
    || (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none")
  ) {
    return NextResponse.json({ error: "This request is not allowed." }, { status: 403 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return NextResponse.json({ error: "We could not sign you out. Please try again." }, { status: 500 });
  }

  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
