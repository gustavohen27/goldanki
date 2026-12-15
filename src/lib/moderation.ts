import type { User } from "@supabase/supabase-js";

export const MODERATOR_EMAIL = "goldanki@protonmail.com";

export function isModerator(user: User | null | undefined): boolean {
  return Boolean(
    user?.email_confirmed_at &&
    user.email?.trim().toLowerCase() === MODERATOR_EMAIL
  );
}
