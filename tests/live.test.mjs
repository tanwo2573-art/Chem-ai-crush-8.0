import test from 'node:test';
import assert from 'node:assert/strict';
import {database,uid} from './db.mjs';

test('Live validates actors, hides answers, pauses, rejects replays and revokes membership',async()=>{
 const {db,as}=await database('20261213090200_chem9_live.sql');
 let room;
 const call=async(action,params={})=>(await db.query('select chem9_live($1,$2) r',[action,JSON.stringify({room,...params})])).rows[0].r;
 try{
 const setup={class:uid(101),prompt:'H₂O?',options:['a','b','c','d'],seconds:30,answer:1};
 await as(2);await assert.rejects(call('create',setup));
 await as(1);await assert.rejects(call('create',{...setup,options:['a','a','c','d']}));
 const created=await call('create',setup);room=created.room;
 const pin=created.pin;assert.match(pin,/^\d{6}$/);
 await as(4);assert.equal((await call('join',{pin})).error,'denied');
 await as(3);const joined=await call('join',{pin});
 assert.equal(joined.prompt,null);assert.equal(joined.answer,null);
 await assert.rejects(call('start'));await assert.rejects(db.query('select * from chem9_private.rooms'));
 await as(1);await call('start');await call('pause');
 await as(3);await assert.rejects(call('answer',{choice:1}));
 await as(1);await call('resume');
 await as(3);const submitted=await call('answer',{choice:1});
 assert.equal(submitted.answer,null);assert.equal(submitted.players[0].score,null);
 await assert.rejects(call('answer',{choice:2}));
 await as(1);const result=await call('finish');assert.equal(result.players[0].score,1);
 assert.equal(result.answer,1);
 const scores=async(group)=>(await db.query('select * from chem9_live_scores($1)',[group])).rows;
 assert.equal((await scores(uid(101)))[0].score,1);
 await as(2);assert.equal((await scores(uid(101))).length,0);
 await as(4);assert.equal((await scores(null)).length,0);
 await as(3);assert.equal((await scores(null)).length,1);
 await as(1);
 room=(await call('create',setup)).room;
 const second=await call('read');
 await as(3);const player=await call('join',{pin:second.pin});
 await as(1);await call('remove',{seat:player.players[0].seat});
 await as(3);await assert.rejects(call('read'));
 assert.equal((await call('join',{pin:second.pin})).error,'denied');
 assert.equal((await db.query('select * from chem9_signal where room=$1',[room])).rows.length,0);
 }finally{await db.close()}
});
