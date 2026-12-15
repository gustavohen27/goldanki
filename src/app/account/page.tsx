import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login");
  }

  const email = typeof data.claims.email === "string" ? data.claims.email : "Account";

  return (
    <main className="account-page">
      <div className="account-panel">
        <Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
        <div className="eyebrow">Your account</div>
        <h1>Welcome to Goldanki.</h1>
        <p>You are signed in as <strong>{email}</strong>.</p>
        <p className="account-note">Your seller dashboard and listing management will be built in the next development step.</p>
        <form action="/auth/signout" method="post">
          <button className="btn" type="submit">Sign out</button>
        </form>
        <Link className="auth-back" href="/">← Back to marketplace</Link>
      </div>
    </main>
  );
}
