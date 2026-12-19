-- Trigger-only and internal functions must not be callable through the REST API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.assert_same_owner() from public, anon;
revoke execute on function public.ai_requests_this_month() from public, anon;
