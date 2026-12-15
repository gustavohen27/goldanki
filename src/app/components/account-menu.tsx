import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AccountMenu() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims?.sub;
  if (typeof userId !== "string") {
    return <div className="header-actions"><Link className="text-link" href="/login">Sign in</Link><Link className="btn" href="/account/listings/new">Start selling</Link></div>;
  }
  const { data: profile } = await supabase.from("profiles").select("display_name, username, avatar_path").eq("id", userId).maybeSingle();
  const avatarUrl = profile?.avatar_path ? supabase.storage.from("seller-avatars").getPublicUrl(profile.avatar_path).data.publicUrl : null;
  const initials = (profile?.display_name || "A").slice(0, 1).toUpperCase();
  return (
    <div className="header-actions account-menu-wrap">
      <Link className="btn" href="/account/listings/new">Start selling</Link>
      <details className="account-menu">
        <summary aria-label="Open your account menu">
          {avatarUrl ? <img src={avatarUrl} alt="" /> : <span>{initials}</span>}
        </summary>
        <div className="account-menu-popover">
          {profile?.username && <Link href={"/sellers/" + profile.username}>My profile</Link>}
          <Link href="/account">My sales</Link>
          <form action="/auth/signout" method="post"><button type="submit">Sign out</button></form>
        </div>
      </details>
    </div>
  );
}
