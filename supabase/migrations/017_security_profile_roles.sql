-- Keep profile editing available without letting API clients assign roles.
-- Supabase commonly grants write privileges at table level. Revoking only the
-- column privilege would not override a table-level grant.
begin;

revoke insert, update on table public.profiles from public, anon, authenticated;
revoke insert (role), update (role) on table public.profiles
  from public, anon, authenticated;

-- Existing own-row RLS policies still govern these writes. New profiles
-- receive the table default role. The ID is set at creation, never on edit.
grant insert (id, full_name, avatar_url, bio) on table public.profiles to authenticated;
grant update (full_name, avatar_url, bio) on table public.profiles to authenticated;

-- The security-definer RPC from 016 still checks that the caller is an admin.
-- Explicitly revoke anon's direct grant as well as the inherited PUBLIC grant.
revoke execute on function public.admin_set_user_role(uuid, text) from public, anon;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;

-- Fail closed if a deployment has extra inherited grants not covered above.
do $$
begin
  if pg_catalog.has_column_privilege('anon', 'public.profiles', 'role', 'INSERT')
     or pg_catalog.has_column_privilege('anon', 'public.profiles', 'role', 'UPDATE')
     or pg_catalog.has_column_privilege('authenticated', 'public.profiles', 'role', 'INSERT')
     or pg_catalog.has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE') then
    raise exception 'Unexpected inherited write access to public.profiles.role';
  end if;
end;
$$;

commit;
