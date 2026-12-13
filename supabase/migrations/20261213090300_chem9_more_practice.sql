begin;
create or replace function public.chem9_answer(p_task text,p_value numeric) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); expected numeric;
begin
 if not exists(select from public.profiles where id=actor and role='student') then
   raise exception 'student required' using errcode='42501';
 end if;
 expected:=case p_task when 'water-1' then 12-3 when 'salt-1' then 600/200
 when 'yield-1' then 6800/80 when 'carbon-1' then 110.0/44 when 'recycle-1' then 500*0.24
 when 'air-1' then 300*21/100
 when 'food-1' then 3.2*250/100
 when 'ice-1' then 45.0/18
 when 'brine-1' then 1500*0.004
 when 'ore-1' then 20*0.8*112/160
 when 'lime-1' then 50.4*100/56
 when 'solar-1' then 140.0/28
 when 'capture-1' then 22*0.8*100/44
 when 'copper-1' then 2000*0.24*0.95
 when 'wateruse-1' then (8-5)*100.0/8
 end;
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
