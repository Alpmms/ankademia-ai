-- Backfill profiles for Auth users who existed before the Phase-1 profile trigger.

insert into public.profiles(id, display_name)
select
  u.id,
  nullif(u.raw_user_meta_data ->> 'display_name', '')
from auth.users u
on conflict (id) do nothing;
