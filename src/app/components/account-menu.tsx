"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useThemePreference, type ThemePreference } from "@/app/components/theme-provider";

type MenuProfile = { id: string; display_name: string | null; username: string | null; avatar_path: string | null };

export default function AccountMenu() {
  const [profile, setProfile] = useState<MenuProfile | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { theme, setTheme } = useThemePreference();

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const loadProfile = async (userId: string) => {
      const { data } = await supabase.from("profiles").select("id, display_name, username, avatar_path").eq("id", userId).maybeSingle();
      if (active) setProfile(data as MenuProfile | null);
      if (active) setLoaded(true);
    };
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      setSignedIn(Boolean(data.user));
      if (data.user) await loadProfile(data.user.id);
      else { setProfile(null); setLoaded(true); }
    };
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setSignedIn(false);
        setProfile(null);
        setLoaded(true);
        return;
      }
      setSignedIn(true);
      const userId = session.user.id;
      void Promise.resolve().then(() => loadProfile(userId));
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const avatarUrl = profile?.avatar_path
    ? createClient().storage.from("seller-avatars").getPublicUrl(profile.avatar_path).data.publicUrl
    : null;
  if (!loaded) return <div className="header-actions account-menu-loading" aria-hidden="true" />;
  if (!signedIn) {
    return <div className="header-actions"><Link className="text-link" href="/login">Sign in</Link><Link className="btn" href="/signup">Get started</Link></div>;
  }
  return (
    <div className="header-actions account-menu-wrap">
      <details className="account-menu">
        <summary aria-label="Open your account menu">
          {avatarUrl ? <img src={avatarUrl} alt="" /> : <span>{(profile?.display_name || "A").slice(0, 1).toUpperCase()}</span>}
        </summary>
        <div className="account-menu-popover">
          <Link href={profile?.username ? "/sellers/" + profile.username : profile?.id ? "/sellers/" + profile.id : "/account"}>My profile</Link>
          <Link href="/account">My sales</Link>
          <Link href="/account/favorites">My favorites</Link>
          <label className="theme-menu-control" htmlFor="goldanki-theme">Appearance</label>
          <select id="goldanki-theme" value={theme} onChange={(event) => setTheme(event.target.value as ThemePreference)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
          <form action="/auth/signout" method="post"><button type="submit">Sign out</button></form>
        </div>
      </details>
    </div>
  );
}
