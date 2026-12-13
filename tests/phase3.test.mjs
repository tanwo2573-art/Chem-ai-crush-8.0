import test from 'node:test';
import assert from 'node:assert/strict';
import {ACADEMY_LESSONS} from '../src/data/academyLessons.ts';
import {worlds,escapeHtml,timings,scoreQuiz,offlineHtml} from '../src/v9/phase3.mjs';
test('36 distinct Academy references',()=>{assert.equal(worlds.length,12);const ids=worlds.flatMap(w=>w.ids);assert.equal(ids.length,36);assert.equal(new Set(ids).size,36);for(const id of ids)assert.ok(ACADEMY_LESSONS.some(l=>l.id===id),id);});
test('timing totals and quiz scores',()=>{for(let n=30;n<=120;n++){const t=timings(n);assert.equal(t.reduce((a,b)=>a+b,0),n);assert.ok(t.every(x=>x>0));}assert.throws(()=>timings(0));const q=ACADEMY_LESSONS[0].questions;assert.equal(scoreQuiz(q,{}),0);assert.equal(scoreQuiz(q,Object.fromEntries(q.map(x=>[x.id,x.correctIndex]))),q.length);});
test('portable HTML escapes content and contains complete quiz',()=>{const l=ACADEMY_LESSONS[0];const html=offlineHtml({...l,titleKk:'<script>alert(1)</script>'});assert.ok(html.includes(escapeHtml('<script>alert(1)</script>')));assert.ok(!html.includes('<script>alert(1)</script>'));assert.equal((html.match(/<fieldset /g)||[]).length,l.questions.length);assert.ok(!/<script[^>]+src=|<link[^>]+href=|fetch\(/i.test(html));});
