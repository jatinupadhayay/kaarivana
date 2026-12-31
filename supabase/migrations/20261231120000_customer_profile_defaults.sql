begin;

alter table public.profiles
  alter column role set default 'customer';

create or replace function public.handle_marketplace_user_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    case
      when new.raw_app_meta_data ->> 'marketplace_role' = 'admin' then 'admin'
      else 'customer'
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$function$;

commit;
