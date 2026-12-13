begin;
create table chem9_private.tutor_usage(
 actor uuid primary key references public.profiles(id), day_utc date not null,
 uses int not null check(uses between 1 and 10), last_use timestamptz not null
);
revoke all on chem9_private.tutor_usage from public,anon,authenticated;
alter table chem9_private.tutor_usage enable row level security;
create function public.chem9_tutor_quota() returns boolean
language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); today date:=(now() at time zone 'UTC')::date;
begin
 if not exists(select from public.profiles where id=who and role in ('teacher','student')) then return false; end if;
 insert into chem9_private.tutor_usage as u values(who,today,1,now())
 on conflict(actor) do update set day_utc=today,last_use=now(),uses=case when u.day_utc=today then u.uses+1 else 1 end
 where (u.day_utc<>today or u.uses<10) and now()-u.last_use>=interval '15 seconds';
 return found;
end$$;
revoke all on function public.chem9_tutor_quota() from public,anon;
grant execute on function public.chem9_tutor_quota() to authenticated;
commit;
