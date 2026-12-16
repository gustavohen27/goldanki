import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PRIVACY_VERSION, recordLegalAcceptance, TERMS_VERSION } from "@/lib/legal-acceptance";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedNext = request.nextUrl.searchParams.get("next") ?? "/account";
  const legalAcceptanceVersion = request.nextUrl.searchParams.get("legal_acceptance");
  let safeNext = new URL("/account", request.url);
  try {
    const candidate = new URL(requestedNext, request.url);
    if (
      requestedNext.startsWith("/")
      && !requestedNext.startsWith("//")
      && candidate.origin === request.nextUrl.origin
    ) {
      safeNext = candidate;
    }
  } catch {
    // Keep the safe /account fallback for malformed redirect targets.
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        return NextResponse.redirect(new URL("/login?error=confirmation", request.url));
      }

      if (legalAcceptanceVersion !== null) {
        if (legalAcceptanceVersion !== TERMS_VERSION) {
          return NextResponse.redirect(new URL("/signup?error=legal_acceptance", request.url));
        }

        const { error: acceptanceError } = await recordLegalAcceptance(supabase, user.id);
        if (acceptanceError) {
          return NextResponse.redirect(new URL("/signup?error=legal_acceptance", request.url));
        }
      } else {
        const { data: existingAcceptance, error: lookupError } = await supabase
          .from("legal_acceptances")
          .select("user_id")
          .eq("user_id", user.id)
          .eq("terms_version", TERMS_VERSION)
          .eq("privacy_version", PRIVACY_VERSION)
          .maybeSingle();

        if (lookupError) {
          return NextResponse.redirect(new URL("/signup?error=legal_acceptance", request.url));
        }

        if (!existingAcceptance) {
          const acceptanceUrl = new URL("/legal-acceptance", request.url);
          acceptanceUrl.searchParams.set("next", `${safeNext.pathname}${safeNext.search}`);
          return NextResponse.redirect(acceptanceUrl);
        }
      }

      return NextResponse.redirect(safeNext);
    }
  }

  return NextResponse.redirect(new URL("/login?error=confirmation", request.url));
}
