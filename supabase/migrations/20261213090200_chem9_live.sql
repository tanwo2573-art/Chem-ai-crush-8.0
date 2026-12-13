begin;
create schema chem9_private;
revoke all on schema chem9_private from public, anon, authenticated;
create table chem9_private.rooms(
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.classes(id),
 owner_id uuid not null references public.profiles(id),
 pin text not null, prompt text not null, options jsonb not null,
 answer int not null check(answer between 0 and 3),
 state text not null default 'waiting' check(state in ('waiting','running','paused','finished')),
 remaining numeric not null, deadline timestamptz,
 created_at timestamptz not null default now()
);
create unique index active_pin on chem9_private.rooms(pin) where state<>'finished';
create index room_class on chem9_private.rooms(class_id);
create index owner_time on chem9_private.rooms(owner_id,created_at);
create table chem9_private.players(
 room uuid references chem9_private.rooms(id), student uuid references public.profiles(id),
 seat bigint generated always as identity, removed boolean not null default false,
 choice int check(choice between 0 and 3), submitted timestamptz,
 primary key(room,student)
);
create index player_student on chem9_private.players(student);
create table chem9_private.limits(actor uuid primary key references public.profiles(id),window_start timestamptz,requests int);
alter table chem9_private.rooms enable row level security;
alter table chem9_private.players enable row level security;
alter table chem9_private.limits enable row level security;
revoke all on all tables in schema chem9_private from public,anon,authenticated;

-- Only invalidation signals are published. No PIN, question, key, identity or scores.
create table public.chem9_signal(room uuid primary key references chem9_private.rooms(id),rev bigint not null default 0);
alter table public.chem9_signal enable row level security;
revoke all on public.chem9_signal from public,anon,authenticated;
grant select on public.chem9_signal to authenticated;
create function chem9_private.member(rid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from chem9_private.rooms r join public.classes c on c.id=r.class_id
 join public.profiles u on u.id=auth.uid()
 where r.id=rid and c.teacher_id=r.owner_id and
 ((r.owner_id=u.id and u.role='teacher') or
 (u.role='student' and exists(select from chem9_private.players p
 join public.class_students m on m.student_id=p.student and m.class_id=r.class_id
 where p.room=rid and p.student=u.id and not p.removed and m.status='approved'))))
$$;
revoke all on function chem9_private.member(uuid) from public,anon;
grant execute on function chem9_private.member(uuid) to authenticated;
create policy read_signal on public.chem9_signal for select to authenticated using(chem9_private.member(room));
do $$begin
 if exists(select from pg_publication where pubname='supabase_realtime' and not puballtables) then
  alter publication supabase_realtime add table public.chem9_signal;
 end if;
end$$;

create function public.chem9_live(action text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); kind text; r chem9_private.rooms; teacher boolean;
 n int; now_at timestamptz; seconds numeric; closed boolean; people jsonb; rid uuid;
begin
 select role into kind from public.profiles where id=actor;
 if kind is null or kind not in ('teacher','student') or action is null or payload is null or
    octet_length(payload::text)>6000 then raise exception 'access denied'; end if;
 if action<>'read' then
   insert into chem9_private.limits as l values(actor,clock_timestamp(),1)
   on conflict on constraint limits_pkey do update set
   requests=case when l.window_start<now()-interval '1 minute' then 1 else l.requests+1 end,
   window_start=case when l.window_start<now()-interval '1 minute' then now() else l.window_start end
   returning requests into n;
   if n>30 then return '{"error":"limit"}'; end if;
 end if;
 if action='create' then
   if kind<>'teacher' or not exists(select from public.classes where id=(payload->>'class')::uuid and teacher_id=actor)
    or coalesce(length(trim(payload->>'prompt')),0) not between 3 and 400
    or jsonb_typeof(payload->'options') is distinct from 'array'
    or jsonb_array_length(payload->'options')<>4
    or (select count(distinct trim(x#>>'{}')) from jsonb_array_elements(payload->'options') x
        where jsonb_typeof(x)='string' and length(trim(x#>>'{}')) between 1 and 120)<>4
    or coalesce((payload->>'seconds')::int,0) not between 10 and 300
    or coalesce((payload->>'answer')::int,-1) not between 0 and 3 then raise exception 'invalid room';end if;
   insert into chem9_private.rooms(class_id,owner_id,pin,prompt,options,answer,remaining)
   values((payload->>'class')::uuid,actor,
     lpad(((('x'||left(gen_random_uuid()::text,8))::bit(32)::bigint)%1000000)::text,6,'0'),
     payload->>'prompt',payload->'options',(payload->>'answer')::int,(payload->>'seconds')::int)
   returning * into r;
   insert into public.chem9_signal(room) values(r.id);
 elsif action='join' then
   select * into r from chem9_private.rooms where pin=payload->>'pin' and state<>'finished' for update;
   if kind<>'student' or not exists(select from public.class_students where class_id=r.class_id and student_id=actor and status='approved')
     or exists(select from chem9_private.players where room=r.id and student=actor and removed)
     then return '{"error":"denied"}'; end if;
   insert into chem9_private.players(room,student) values(r.id,actor) on conflict do nothing;
 else
   rid:=(payload->>'room')::uuid;
   if not chem9_private.member(rid) then raise exception 'access denied'; end if;
   if action='read' then select * into r from chem9_private.rooms where id=rid;
   else select * into r from chem9_private.rooms where id=rid for update;end if;
   now_at:=clock_timestamp();
   if action='answer' and kind='student' and r.state='running' and now_at<r.deadline and (payload->>'choice')::int between 0 and 3 then
     update chem9_private.players set choice=(payload->>'choice')::int,submitted=now_at
     where room=rid and student=actor and choice is null and not removed;
     if not found then raise exception 'already answered'; end if;
   elsif action<>'read' then
     if r.owner_id<>actor or r.state='finished' then raise exception 'access denied';end if;
     if (action='start' and r.state='waiting') or (action='resume' and r.state='paused') then
       r.state:='running';r.deadline:=now_at+r.remaining*interval '1 second';
     elsif action='pause' and r.state='running' and r.deadline>now_at then
       r.state:='paused';r.remaining:=extract(epoch from r.deadline-now_at);
     elsif action='finish' then r.state:='finished';
     elsif action='remove' then
       update chem9_private.players set removed=true where room=rid and seat=(payload->>'seat')::bigint;
     else raise exception 'invalid transition';end if;
     update chem9_private.rooms set state=r.state,remaining=r.remaining,deadline=r.deadline where id=rid;
   end if;
 end if;
 if action<>'read' then update public.chem9_signal set rev=rev+1 where room=r.id;end if;
 teacher:=actor=r.owner_id;
 seconds:=case when r.state='running' then greatest(0,extract(epoch from r.deadline-clock_timestamp()))
 when r.state='finished' then 0 else r.remaining end;
 closed:=seconds=0;
 select coalesce(jsonb_agg(jsonb_build_object('seat',p.seat,'me',p.student=actor,'answered',p.choice is not null,
   'score',case when closed then coalesce((p.choice=r.answer)::int,0) end)
   order by case when closed then coalesce((p.choice=r.answer)::int,0) end desc,p.seat),'[]') into people
 from chem9_private.players p join public.class_students m on m.class_id=r.class_id and m.student_id=p.student
 where p.room=r.id and not p.removed and m.status='approved';
 return jsonb_build_object('room',r.id,'pin',case when teacher then r.pin end,
   'state',case when closed and r.state='running' then 'expired' else r.state end,
   'seconds',ceil(seconds),'prompt',case when teacher or r.state<>'waiting' then r.prompt end,
   'options',case when teacher or r.state<>'waiting' then r.options end,
   'answer',case when closed then r.answer end,'players',people);
end$$;
revoke all on function public.chem9_live(text,jsonb) from public,anon;
grant execute on function public.chem9_live(text,jsonb) to authenticated;
-- Only submitted answers from closed rooms. Teachers must still own the specific class.
create function public.chem9_live_scores(p_class uuid default null)
returns table(student_id uuid,activity_id uuid,score integer,recorded_at timestamptz)
language sql stable security definer set search_path='' as $$
 select p.student,r.id,(p.choice=r.answer)::int,p.submitted
 from chem9_private.players p join chem9_private.rooms r on r.id=p.room
 join public.classes c on c.id=r.class_id
 join public.profiles u on u.id=auth.uid()
 where r.state='finished' and p.choice is not null and not p.removed and
 ((u.role='student' and p.student=u.id and p_class is null) or
  (u.role='teacher' and r.owner_id=u.id and c.teacher_id=u.id and c.id=p_class
    and exists(select from public.class_students m where m.class_id=c.id and m.student_id=p.student and m.status='approved')))
 order by p.submitted desc,r.id,p.student limit 500
$$;
revoke all on function public.chem9_live_scores(uuid) from public,anon;
grant execute on function public.chem9_live_scores(uuid) to authenticated;
commit;
