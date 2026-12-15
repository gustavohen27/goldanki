"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MenuProfile = { display_name: string | null; username: string | null; avatar_path: string | null };

export default function AccountMenu() {
  const [profile, setProfile] = useState<MenuProfile | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const load = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!active) return;
      if (authData.user) {
        setSignedIn(true);
        const { data } = await supabase.from("profiles").select("display_name, username, avatar_path").eq("id", authData.user.id).maybeSingle();
        if (active) setProfile(data as MenuProfile | null);
      } else {
        setSignedIn(false);
      }
      if (active) setLoaded(true);
    };
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { void load(); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const avatarUrl = profile?.avatar_path
    ? createClient().storage.from("seller-avatars").getPublicUrl(profile.avatar_path).data.publicUrl
    : null;
  if (!loaded || !signedIn) {
    return <div className="header-actions">{loaded && <Link className="text-link" href="/login">Sign in</Link>}<Link className="btn" href={signedIn ? "/account/listings/new" : "/signup"}>{signedIn ? "Start selling" : "Get started"}</Link></div>;
  }
  return (
    <div className="header-actions account-menu-wrap">
      <Link className="btn" href="/account/listings/new">Start selling</Link>
      <details className="account-menu">
        <summary aria-label="Open your account menu">
          {avatarUrl ? <img src={avatarUrl} alt="" /> : <span>{(profile?.display_name || "A").slice(0, 1).toUpperCase()}</span>}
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
