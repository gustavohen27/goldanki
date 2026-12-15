import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedNext = request.nextUrl.searchParams.get("next") ?? "/account";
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
      return NextResponse.redirect(safeNext);
    }
  }

  return NextResponse.redirect(new URL("/login?error=confirmation", request.url));
}
