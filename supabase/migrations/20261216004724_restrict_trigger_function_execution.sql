-- Trigger functions are implementation details, not callable RPC endpoints.
revoke all on function public.enforce_listing_limit() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
