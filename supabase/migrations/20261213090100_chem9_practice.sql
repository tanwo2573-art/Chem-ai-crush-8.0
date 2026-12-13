begin;
create table public.chem9_practice (
 student_id uuid not null references public.profiles(id),
 task text not null,
 solved boolean not null,
 updated_at timestamptz not null default now(),
 primary key(student_id,task)
);
alter table public.chem9_practice enable row level security;
revoke all on public.chem9_practice from public,anon,authenticated;
grant select on public.chem9_practice to authenticated;
create policy chem9_read on public.chem9_practice for select to authenticated
 using(student_id=(select auth.uid()) or exists (
   select 1 from public.class_students m join public.classes c on c.id=m.class_id
   join public.profiles t on t.id=c.teacher_id
   where m.student_id=chem9_practice.student_id and m.status='approved'
     and t.role='teacher' and t.id=(select auth.uid())));
-- One best result per versioned task. XP is derived once from each solved row.
create function public.chem9_answer(p_task text,p_value numeric) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); expected numeric;
begin
 if not exists(select from public.profiles where id=actor and role='student') then
   raise exception 'student required' using errcode='42501';
 end if;
 expected:=case p_task when 'water-1' then 12-3 when 'salt-1' then 600/200
 when 'yield-1' then 6800/80 when 'carbon-1' then 110.0/44 when 'recycle-1' then 500*0.24 end;
 if expected is null or p_value is null or not(p_value between 0 and 999999.9999)
 or scale(p_value)>4 then raise exception 'invalid input'; end if;
 insert into public.chem9_practice(student_id,task,solved) values(actor,p_task,p_value=expected)
 on conflict(student_id,task) do update set solved=true,updated_at=now()
 where not chem9_practice.solved and excluded.solved;
 return p_value=expected;
end $$;
revoke all on function public.chem9_answer(text,numeric) from public,anon;
grant execute on function public.chem9_answer(text,numeric) to authenticated;
commit;
