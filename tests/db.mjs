import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
export const uid=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0');
export async function database(file){
 const db=new PGlite();
 await db.exec(fixture);
 await db.exec(await readFile('supabase/migrations/'+file,'utf8'));
 const as=async(n)=>db.exec(`set role authenticated; set test.actor='${uid(n)}';`);
 return {db,as};
}

export const fixture=`create role anon; create role authenticated;
 create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select current_setting('test.actor')::uuid$$;
 grant usage on schema auth to authenticated;
 create table profiles(id uuid primary key,role text);
 create table classes(id uuid primary key,teacher_id uuid);
 create table class_students(class_id uuid,student_id uuid,status text);
 grant select on profiles,classes,class_students to authenticated;
 insert into profiles select ('00000000-0000-0000-0000-'||lpad(i::text,12,'0'))::uuid,
 case when i in (1,2) then 'teacher' else 'student' end from generate_series(1,45) i;
 insert into classes values('${uid(101)}','${uid(1)}'),('${uid(102)}','${uid(2)}');
 insert into class_students values('${uid(101)}','${uid(3)}','approved'),('${uid(102)}','${uid(4)}','approved'),
 ('${uid(101)}','${uid(4)}','pending');`;
