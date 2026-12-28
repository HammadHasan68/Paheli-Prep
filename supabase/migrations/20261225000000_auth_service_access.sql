-- Authenticated users access their own app rows through RLS. The service role
-- is used only for rate limiting and answer-key operations on the server.
grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.rate_limits,
  public.puzzle_keys
to service_role;
