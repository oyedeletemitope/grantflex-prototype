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
