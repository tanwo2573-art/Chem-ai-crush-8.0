import {database} from './db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {tasks,summary,parseAnswer,csv} from '../src/v9/practice.ts';
import {ACADEMY_LESSONS} from '../src/data/academyLessons.ts';
test('all practice contexts map to existing lessons; export neutralizes formula cells',()=>{
 for(const t of tasks)assert.ok(ACADEMY_LESSONS.some(l=>l.id===t.lesson&&l.grade===t.grade));
 assert.equal(parseAnswer('2,5'),2.5);assert.equal(parseAnswer(''),null);
 assert.equal(parseAnswer('NaN'),null);assert.ok(csv([['=1+1']]).includes("'=1+1"));
 const a={origin:'server',source:'pisa',activityId:'salt-1',score:1,max:1};
 assert.equal(summary([a,a,{...a,origin:'practice',activityId:'other'}]).xp,10);
});
test('isolated PostgreSQL: server keys, best score, replay and restrictive visibility',async()=>{
 const {db,as}=await database('20261213090100_chem9_practice.sql');
 try{
 await db.exec(await (await import('node:fs/promises')).readFile('supabase/migrations/20261213090300_chem9_more_practice.sql','utf8'));
 assert.equal(new Set(tasks.map(t=>t.id)).size,15);
 const submit=async(t,v)=>(await db.query('select chem9_answer($1,$2) ok',[t,v])).rows[0].ok;
 const count=async()=>(await db.query('select * from chem9_practice where solved')).rows.length;
 await as(3);
 for(const t of tasks){
   assert.equal(await submit(t.id,0),false);
   assert.equal(await submit(t.id,t.answer),true);
   await submit(t.id,t.answer);await submit(t.id,1);
 }
 assert.equal(await count(),tasks.length);
 await assert.rejects(submit('unknown',1));
 await assert.rejects(db.exec('update chem9_practice set solved=false'));
 await as(4);assert.equal(await count(),0);await submit('water-1',9);
 await as(1);assert.equal(await count(),tasks.length);await assert.rejects(submit('water-1',9));
 await as(2);assert.equal(await count(),1);
 await db.exec('set role anon');await assert.rejects(submit('water-1',9));
 }finally{await db.close()}
});
