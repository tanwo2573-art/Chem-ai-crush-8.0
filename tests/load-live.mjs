// Disposable local PostgreSQL cluster only. Requires pg in the test runner.
import {fixture,uid} from './db.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {Client}=createRequire(import.meta.url)('pg');
const host=process.env.CHEM_TEST_SOCKET;
assert.ok(host?.startsWith('/tmp/') && !host.includes(','));
const clients=[];
async function connect(){
 const c=new Client({host,port:55499,database:'postgres',user:process.env.USER});
 await c.connect();clients.push(c);return c;
}
try{
 const root=await connect();
 const fixtureSql=fixture.replace('create role anon; create role authenticated;',()=>`
 do $$begin if not exists(select from pg_roles where rolname='anon') then create role anon; create role authenticated;end if;end$$;`);
 assert.equal((await root.query("select to_regclass('public.profiles') id")).rows[0].id,null);
 await root.query(fixtureSql);
 await root.query('create publication supabase_realtime');
 await root.query(await readFile('supabase/migrations/20261213090200_chem9_live.sql','utf8'));
 await root.query(await readFile('supabase/migrations/20261213090400_chem9_rounds.sql','utf8'));
 await root.query(`insert into class_students select '${uid(101)}',id,'approved' from profiles where role='student' and id>='${uid(5)}'`);
 async function login(n){
   const c=await connect();
   await c.query(`set role authenticated;set test.actor='${uid(n)}'`);
   return async(action,payload)=>(await c.query('select chem9_live($1,$2) result',[action,JSON.stringify(payload)])).rows[0].result;
 }
 const teacher=await login(1);
 const {pin,room}=await teacher('create',{class:uid(101),prompt:'H₂O?',options:['a','b','c','d'],answer:2,seconds:60,teams:true,more:[{prompt:'CO₂?',options:['a','b','c','d'],answer:3}]});
 const students=await Promise.all(Array.from({length:40},(_,i)=>login(i+5)));
 const start=Date.now();
 await Promise.all(students.map(s=>s('join',{pin})));
 assert.equal((await teacher('start',{room})).players.length,40);
 const results=await Promise.all(students.map((s,i)=>s('answer',{room,choice:i%4})));
 assert.ok(results.every(r=>r.answer===null));
 await teacher('next',{room,round:1});
 const resumed=await Promise.all(students.map(s=>s('join',{pin})));
 assert.ok(resumed.every(r=>r.round===2&&r.players.length===40));
 await Promise.all(students.map((s,i)=>s('answer',{room,round:2,choice:i%4})));
 const final=await teacher('finish',{room});
 assert.equal(final.players.filter(p=>p.answered).length,40);
 assert.equal(final.players.filter(p=>p.score===1).length,20);
 assert.equal(final.players.filter(p=>p.team===1).length,20);
 console.log('40 connections, 40 reconnects, 80 answers, 20 correct, elapsed ms',Date.now()-start);
}finally{await Promise.all(clients.map(c=>c.end()))}
