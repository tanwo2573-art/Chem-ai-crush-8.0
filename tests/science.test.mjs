import test from "node:test";
import assert from "node:assert/strict";
import { templates, inspect, validGraph } from "../src/v9/models.ts";
import {
  elements,
  massHelp,
  reactions,
  simulate,
} from "../src/v9/chemistry.ts";
test("13 school templates: neutral valences, connected graphs and formula masses", () => {
  assert.equal(templates.length, 13);
  for (const m of templates) {
    const result = inspect(m);
    assert.ok(result.connected);
    assert.deepEqual(result.incomplete, []);
    assert.equal(result.mass, massHelp(m.label).molarMass);
  }
  assert.equal(
    validGraph({ atoms: [["H", 0, 0, 0]], bonds: [[0, 1, 1]] }),
    false,
  );
  assert.ok(Math.abs(massHelp("Ca(OH)₂").molarMass - 74.09) < 0.1);
  assert.equal(massHelp("Invalid"), null);
});
test("reaction atom balance and limiting reagent in either order", () => {
  for (const r of reactions)
    assert.deepEqual(elements(r.left), elements(r.right));
  assert.equal(simulate("NaOH", "CaCl2", 1, 1).extent, 0.5);
  assert.equal(simulate("CaCl2", "NaOH", 1, 1).extent, 0.5);
  assert.equal(simulate("Fe", "NaOH", 1, 1), null);
  assert.equal(simulate("HCl", "NaOH", 0, 1), null);
});
import { handle } from "../supabase/functions/chem9-tutor/index.js";
test("optional tutor refuses unknown topics, defaults off, checks quota before model", async () => {
  const req = (lesson = "q2-g8-general-16") =>
    new Request("https://test.invalid", {
      method: "POST",
      headers: { authorization: "Bearer fixture" },
      body: JSON.stringify({ lesson, lang: "kk" }),
    });
  const configured = (k) =>
    k === "CHEM9_LOCAL_INFERENCE" ? "https://test.invalid/model" : "sample";
  assert.equal((await handle(req(), () => undefined)).status, 503);
  assert.equal((await handle(req("unlisted"), configured)).status, 400);
  assert.equal(
    (await handle(req(), configured, async () => Response.json(false))).status,
    429,
  );
  const reply = await handle(req(), configured, async (url, opt) => {
    if (url.endsWith("/model")) {
      assert.ok(!opt.body.includes("fixture"));
      return Response.json({ response: "test" });
    }
    return Response.json(true);
  });
  assert.equal(reply.status, 200);
});
import {database} from './db.mjs';
import {readFile} from 'node:fs/promises';
test('isolated tutor quota: unauthenticated denied and immediate repeat blocked',async()=>{
 const {db,as}=await database('20261213090200_chem9_live.sql');
 try{
 await db.exec(await readFile('supabase/migrations/20261213090500_chem9_tutor.sql','utf8'));
 const consume=async()=> (await db.query('select chem9_tutor_quota() ok')).rows[0].ok;
 await as(3);
 assert.equal(await consume(),true);
 assert.equal(await consume(),false);
 await as(4);assert.equal(await consume(),true);
 await db.exec('set role anon');await assert.rejects(consume());
 }finally{await db.close()}
});
