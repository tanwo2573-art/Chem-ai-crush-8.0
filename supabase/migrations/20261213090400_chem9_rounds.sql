begin;
alter table chem9_private.rooms
 add column questions jsonb not null default '[]',
 add column round_no int not null default 1,
 add column duration int not null default 45,
 add column teams boolean not null default false;
alter table chem9_private.players add column team int, add column points int not null default 0;
create table chem9_private.round_log(
 room uuid, student uuid, round_no int, choice int, correct boolean not null, submitted timestamptz,
 primary key(room,student,round_no),
 foreign key(room,student) references chem9_private.players(room,student)
);
alter table chem9_private.round_log enable row level security;
revoke all on chem9_private.round_log from public,anon,authenticated;
create or replace function public.chem9_live(action text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); kind text; r chem9_private.rooms; teacher boolean;
 n int; now_at timestamptz; seconds numeric; closed boolean; people jsonb; rid uuid; item jsonb; roster jsonb:=coalesce(payload->'more','[]'); assigned int;
begin
 select role into kind from public.profiles where id=actor;
 if kind is null or kind not in ('teacher','student') or action is null or payload is null or
    octet_length(payload::text)>40000 then raise exception 'access denied'; end if;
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
   if jsonb_typeof(roster)<>'array' or jsonb_array_length(roster)>9 then raise exception 'invalid count';end if;
   for item in select * from jsonb_array_elements(roster) loop
     if coalesce(length(trim(item->>'prompt')),0) not between 3 and 400
       or jsonb_typeof(item->'options') is distinct from 'array'
       or jsonb_array_length(item->'options')<>4
       or (select count(distinct trim(x#>>'{}')) from jsonb_array_elements(item->'options') x
           where jsonb_typeof(x)='string' and length(trim(x#>>'{}')) between 1 and 120)<>4
       or coalesce((item->>'answer')::int,-1) not between 0 and 3 then raise exception 'invalid question'; end if;
   end loop;
   if exists(select from jsonb_array_elements(roster||jsonb_build_array(payload)) q
     group by lower(trim(q->>'prompt')) having count(*)>1) then raise exception 'duplicate question';end if;
   insert into chem9_private.rooms(class_id,owner_id,pin,prompt,options,answer,remaining,questions,duration,teams)
   values((payload->>'class')::uuid,actor,
     lpad(((('x'||left(gen_random_uuid()::text,8))::bit(32)::bigint)%1000000)::text,6,'0'),
     payload->>'prompt',payload->'options',(payload->>'answer')::int,(payload->>'seconds')::int,roster,(payload->>'seconds')::int,coalesce((payload->>'teams')::boolean,false))
   returning * into r;
   insert into public.chem9_signal(room) values(r.id);
 elsif action='join' then
   select * into r from chem9_private.rooms where pin=payload->>'pin' and state<>'finished' for update;
   if kind<>'student' or not exists(select from public.class_students where class_id=r.class_id and student_id=actor and status='approved')
     or exists(select from chem9_private.players where room=r.id and student=actor and removed)
     then return '{"error":"denied"}'; end if;
   if r.state<>'waiting' and not exists(select from chem9_private.players where room=r.id and student=actor) then
     return '{"error":"closed"}';end if;
   if r.teams then
     select case when count(*) filter(where team=1)<=count(*) filter(where team=2) then 1 else 2 end
     into assigned from chem9_private.players where room=r.id and not removed;
   end if;
   insert into chem9_private.players(room,student,team) values(r.id,actor,assigned) on conflict do nothing;
 else
   rid:=(payload->>'room')::uuid;
   if not chem9_private.member(rid) then raise exception 'access denied'; end if;
   if action='read' then select * into r from chem9_private.rooms where id=rid;
   else select * into r from chem9_private.rooms where id=rid for update;end if;
   if action in ('answer','next') and coalesce((payload->>'round')::int,1)<>r.round_no then
     raise exception 'stale question';end if;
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
     elsif action='next' and r.state='running' and r.round_no<=jsonb_array_length(r.questions) then
       item:=r.questions->(r.round_no-1);
       insert into chem9_private.round_log(room,student,round_no,choice,correct,submitted)
         select rid,student,r.round_no,choice,coalesce(choice=r.answer,false),submitted
         from chem9_private.players where room=rid and not removed;
       update chem9_private.players set points=points+coalesce((choice=r.answer)::int,0),
         choice=null,submitted=null where room=rid and not removed;
       r.round_no:=r.round_no+1;r.prompt:=item->>'prompt';r.options:=item->'options';
       r.answer:=(item->>'answer')::int;r.remaining:=r.duration;r.deadline:=now_at+r.duration*interval '1 second';
     elsif action='finish' then r.state:='finished';
     elsif action='remove' then
       update chem9_private.players set removed=true where room=rid and seat=(payload->>'seat')::bigint;
     else raise exception 'invalid transition';end if;
     update chem9_private.rooms set round_no=r.round_no,prompt=r.prompt,options=r.options,answer=r.answer,state=r.state,remaining=r.remaining,deadline=r.deadline where id=rid;
   end if;
 end if;
 if action<>'read' then update public.chem9_signal set rev=rev+1 where room=r.id;end if;
 teacher:=actor=r.owner_id;
 seconds:=case when r.state='running' then greatest(0,extract(epoch from r.deadline-clock_timestamp()))
 when r.state='finished' then 0 else r.remaining end;
 closed:=seconds=0;
 select coalesce(jsonb_agg(jsonb_build_object('seat',p.seat,'me',p.student=actor,'answered',p.choice is not null,
   'team',p.team,'score',p.points+case when closed then coalesce((p.choice=r.answer)::int,0) else 0 end)
   order by p.points+case when closed then coalesce((p.choice=r.answer)::int,0) else 0 end desc,p.seat),'[]') into people
 from chem9_private.players p join public.class_students m on m.class_id=r.class_id and m.student_id=p.student
 where p.room=r.id and not p.removed and m.status='approved';
 return jsonb_build_object('room',r.id,'pin',case when teacher then r.pin end,
   'state',case when closed and r.state='running' then 'expired' else r.state end,
   'round',r.round_no,'count',jsonb_array_length(r.questions)+1,'seconds',ceil(seconds),'prompt',case when teacher or r.state<>'waiting' then r.prompt end,
   'options',case when teacher or r.state<>'waiting' then r.options end,
   'answer',case when closed then r.answer end,'players',people);
end$$;
revoke all on function public.chem9_live(text,jsonb) from public,anon;
grant execute on function public.chem9_live(text,jsonb) to authenticated;
-- Only submitted answers from closed rooms. Teachers must still own the specific class.
create function public.chem9_round_scores(p_class uuid default null)
returns table(student_id uuid,activity_id uuid,score integer,total integer,recorded_at timestamptz)
language sql stable security definer set search_path='' as $$
 select p.student,r.id,p.points+coalesce((p.choice=r.answer)::int,0),r.round_no,coalesce(p.submitted,h.last_answer)
 from chem9_private.players p join chem9_private.rooms r on r.id=p.room
 join public.classes c on c.id=r.class_id
 join public.profiles u on u.id=auth.uid()
 left join lateral (select max(l.submitted) last_answer from chem9_private.round_log l where l.room=p.room and l.student=p.student) h on true
 where r.state='finished' and coalesce(p.submitted,h.last_answer) is not null and not p.removed and
 ((u.role='student' and p.student=u.id and p_class is null) or
  (u.role='teacher' and r.owner_id=u.id and c.teacher_id=u.id and c.id=p_class
    and exists(select from public.class_students m where m.class_id=c.id and m.student_id=p.student and m.status='approved')))
 order by coalesce(p.submitted,h.last_answer) desc,r.id,p.student limit 500
$$;
revoke all on function public.chem9_round_scores(uuid) from public,anon;
grant execute on function public.chem9_round_scores(uuid) to authenticated;
-- Keep the original one-question contract accurate for older clients.
create or replace function public.chem9_live_scores(p_class uuid default null)
returns table(student_id uuid,activity_id uuid,score integer,recorded_at timestamptz)
language sql stable security definer set search_path='' as $$
 select s.student_id,s.activity_id,s.score,s.recorded_at from public.chem9_round_scores(p_class) s where s.total=1
$$;
commit;
