-- GrantFlex curriculum v1. Run the entire file in Supabase SQL Editor.
-- Creates only GrantFlex-prefixed objects; does not change unrelated tables.
begin;
create schema if not exists grantflex_private;
revoke all on schema grantflex_private from public, anon, authenticated;
create table if not exists grantflex_private.questions (
 id text primary key, level_index integer not null check(level_index between 0 and 2),
 question_index integer not null check(question_index between 0 and 4), answer jsonb not null,
 unique(level_index,question_index)
);
create table if not exists public.grantflex_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 started boolean not null default false,
 session jsonb,
 readiness jsonb not null default '{}'::jsonb,
 note text not null default '' check(length(note)<=1000),
 updated_at timestamptz not null default now()
);
create table if not exists public.grantflex_exercise_completions (
 user_id uuid not null references auth.users(id) on delete cascade,
 question_id text not null references grantflex_private.questions(id),
 curriculum_version integer not null default 1 check(curriculum_version=1),
 completed_at timestamptz not null default now(),
 primary key(user_id,question_id,curriculum_version)
);
create table if not exists public.grantflex_lesson_completions (
 user_id uuid not null references auth.users(id) on delete cascade,
 level_index integer not null check(level_index between 0 and 2),
 curriculum_version integer not null default 1 check(curriculum_version=1),
 completed_at timestamptz not null default now(),
 primary key(user_id,level_index,curriculum_version)
);
alter table public.grantflex_progress enable row level security;
alter table public.grantflex_exercise_completions enable row level security;
alter table public.grantflex_lesson_completions enable row level security;
drop policy if exists own_progress on public.grantflex_progress;
create policy own_progress on public.grantflex_progress for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists own_exercises on public.grantflex_exercise_completions;
create policy own_exercises on public.grantflex_exercise_completions for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists own_lessons on public.grantflex_lesson_completions;
create policy own_lessons on public.grantflex_lesson_completions for select to authenticated using(user_id=(select auth.uid()));
revoke all on public.grantflex_progress, public.grantflex_exercise_completions, public.grantflex_lesson_completions from public, anon, authenticated;
grant select on public.grantflex_progress, public.grantflex_exercise_completions, public.grantflex_lesson_completions to authenticated;
insert into grantflex_private.questions(id,level_index,question_index,answer) values
('l1',0,0,'"bilateral"'::jsonb),
('l2',0,1,'{"foundation":"giving","corporate":"company","multilateral":"countries"}'::jsonb),
('l3',0,2,'"fit"'::jsonb),
('l4',0,3,'"no"'::jsonb),
('l5',0,4,'"map"'::jsonb),
('r1',1,0,'"no"'::jsonb),
('r2',1,1,'{"team":"strength","records":"weakness","call":"opportunity"}'::jsonb),
('r3',1,2,'"fix"'::jsonb),
('r4',1,3,'"relevance"'::jsonb),
('r5',1,4,'"action"'::jsonb),
('d1',2,0,'"b"'::jsonb),
('d2',2,1,'"no"'::jsonb),
('d3',2,2,'{"a":"theme","b":"fit","c":"age"}'::jsonb),
('d4',2,3,'"yes"'::jsonb),
('d5',2,4,'"verify"'::jsonb)
on conflict(id) do update set level_index=excluded.level_index, question_index=excluded.question_index, answer=excluded.answer;

-- All functions derive the user from Supabase Auth; no caller-supplied user ID.
create or replace function public.grantflex_load() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); p public.grantflex_progress; a jsonb; c jsonb;
begin
 if u is null then raise exception 'Sign in required' using errcode='28000'; end if;
 insert into public.grantflex_progress(user_id) values(u) on conflict do nothing;
 select * into p from public.grantflex_progress where user_id=u;
 select coalesce(jsonb_agg(question_id order by question_id),'[]'::jsonb) into a from public.grantflex_exercise_completions where user_id=u and curriculum_version=1;
 select coalesce(jsonb_agg(case level_index when 0 then 'landscape' when 1 then 'readiness' else 'detective' end order by level_index),'[]'::jsonb) into c from public.grantflex_lesson_completions where user_id=u and curriculum_version=1;
 return jsonb_build_object('version',1,'started',p.started,'session',p.session,'readiness',p.readiness,'note',p.note,'awarded',a,'completed',c);
end $$;

create or replace function public.grantflex_save(p_state jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s jsonb:=p_state->'session'; r jsonb:=p_state->'readiness'; clean_r jsonb:='{}'; k text; v text; li integer; qi integer; earned integer:=0; old_s jsonb; q grantflex_private.questions; checked jsonb:='null';
begin
 if u is null then raise exception 'Sign in required' using errcode='28000'; end if;
 if jsonb_typeof(p_state) is distinct from 'object' or length(p_state::text)>20000 or jsonb_typeof(r) is distinct from 'object' or jsonb_typeof(p_state->'note') is distinct from 'string' or length(p_state->>'note')>1000 then raise exception 'Invalid learning state'; end if;
 foreach k in array array['registration','finance','safeguarding','evidence','capacity'] loop
   v:=r->>k;
   if v is not null then
     if jsonb_typeof(r->k)<>'string' or v not in ('ready','building','unsure') then raise exception 'Invalid checklist response'; end if;
     clean_r:=clean_r||jsonb_build_object(k,v);
   end if;
 end loop;
 insert into public.grantflex_progress(user_id) values(u) on conflict do nothing;
 select session into old_s from public.grantflex_progress where user_id=u for update;
 if s is not null and s<>'null'::jsonb then
   if jsonb_typeof(s)<>'object' or coalesce(s->>'level','') !~ '^[0-2]$' or coalesce(s->>'index','') !~ '^[0-4]$' or coalesce(s->>'stage','') not in ('learn','play','prove','results') or coalesce(jsonb_typeof(s->'selection'),'null') not in ('string','object') then raise exception 'Invalid session'; end if;
   li:=(s->>'level')::integer; qi:=(s->>'index')::integer;
   if li>0 and not exists(select 1 from public.grantflex_lesson_completions where user_id=u and level_index=li-1 and curriculum_version=1) then raise exception 'Complete the previous level first'; end if;
   if s->>'stage'='results' and not exists(select 1 from public.grantflex_lesson_completions where user_id=u and level_index=li and curriculum_version=1) then raise exception 'Level is not complete'; end if;
   if s->>'stage'='prove' and (li<>1 or (select count(*) from public.grantflex_exercise_completions e join grantflex_private.questions qq on qq.id=e.question_id where e.user_id=u and qq.level_index=li and e.curriculum_version=1)<>5) then raise exception 'Complete the exercises first'; end if;
   select * into q from grantflex_private.questions where level_index=li and question_index=qi;
   if s->>'checked'='correct' and s->'selection'=q.answer and exists(select 1 from public.grantflex_exercise_completions where user_id=u and question_id=q.id and curriculum_version=1) then checked:='"correct"'::jsonb;
   elsif s->>'checked'='incorrect' and s->'selection'<>q.answer then checked:='"incorrect"'::jsonb; end if;
   -- Visit XP is maintained on the server, never accepted from p_state.
   if old_s->>'level'=s->>'level' then earned:=coalesce((old_s->>'earned')::integer,0); end if;
   if s->>'stage'='learn' then earned:=0; end if;
   s:=jsonb_build_object('level',li,'index',qi,'stage',s->>'stage','selection',s->'selection','checked',checked,'earned',earned);
 end if;
 update public.grantflex_progress set started=coalesce(p_state->'started'='true'::jsonb,false),session=s,readiness=clean_r,note=p_state->>'note',updated_at=now() where user_id=u;
 return public.grantflex_load();
end $$;

create or replace function public.grantflex_submit(p_question_id text,p_selection jsonb,p_state jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); q grantflex_private.questions; s jsonb; ok boolean; added integer:=0;
begin
 perform public.grantflex_save(p_state); -- validates, and locks this user's row for the transaction
 select * into q from grantflex_private.questions where id=p_question_id;
 if not found then raise exception 'Unknown exercise'; end if;
 select session into s from public.grantflex_progress where user_id=u;
 if s is null or s->>'stage'<>'play' or (s->>'level')::integer<>q.level_index or (s->>'index')::integer<>q.question_index then raise exception 'Exercise does not match active session'; end if;
 if p_selection is null or length(p_selection::text)>2000 or jsonb_typeof(p_selection) not in ('string','object') then raise exception 'Invalid selection'; end if;
 ok:=p_selection=q.answer;
 if ok then
   insert into public.grantflex_exercise_completions(user_id,question_id) values(u,q.id) on conflict do nothing;
   get diagnostics added=row_count;
 end if;
 s:=s||jsonb_build_object('selection',p_selection,'checked',case when ok then 'correct' else 'incorrect' end,'earned',coalesce((s->>'earned')::integer,0)+added*20);
 update public.grantflex_progress set session=s,updated_at=now() where user_id=u;
 return public.grantflex_load();
end $$;

create or replace function public.grantflex_complete(p_state jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); li integer; s jsonb; r jsonb;
begin
 perform public.grantflex_save(p_state);
 select session,readiness into s,r from public.grantflex_progress where user_id=u;
 if s is null or s='null'::jsonb then raise exception 'No active lesson'; end if;
 li:=(s->>'level')::integer;
 if (select count(*) from public.grantflex_exercise_completions e join grantflex_private.questions qq on qq.id=e.question_id where e.user_id=u and qq.level_index=li and e.curriculum_version=1)<>5 then raise exception 'Complete all five exercises first'; end if;
 if li=1 and (select count(*) from jsonb_each_text(r) where value in ('ready','building','unsure'))<>5 then raise exception 'Complete the readiness checklist'; end if;
 insert into public.grantflex_lesson_completions(user_id,level_index) values(u,li) on conflict do nothing;
 update public.grantflex_progress set session=s||'{"stage":"results"}'::jsonb,updated_at=now() where user_id=u;
 return public.grantflex_load();
end $$;
revoke all on grantflex_private.questions from public,anon,authenticated;
revoke execute on function public.grantflex_load(),public.grantflex_save(jsonb),public.grantflex_submit(text,jsonb,jsonb),public.grantflex_complete(jsonb) from public,anon,authenticated;
grant execute on function public.grantflex_load(),public.grantflex_save(jsonb),public.grantflex_submit(text,jsonb,jsonb),public.grantflex_complete(jsonb) to authenticated;
commit;
