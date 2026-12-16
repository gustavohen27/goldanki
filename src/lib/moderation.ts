import "server-only";
import type { User } from "@supabase/supabase-js";

export const MODERATOR_EMAILS = [
  "goldanki@protonmail.com",
  "ssgustavohenriquess1@gmail.com",
] as const;

export function isModerator(user: User | null | undefined): boolean {
  return Boolean(
    user?.email_confirmed_at &&
    MODERATOR_EMAILS.includes(user.email?.trim().toLowerCase() as (typeof MODERATOR_EMAILS)[number])
  );
}
