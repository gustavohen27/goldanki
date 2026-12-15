import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { recordLegalAcceptance } from "@/lib/legal-acceptance";

export async function POST() {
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
