import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { database, uid } from "./db.mjs";
test("two rounds: teams, reconnect, stale answers, totals and teacher visibility", async () => {
  const { db, as } = await database("20261213090200_chem9_live.sql");
  try {
    await db.exec(
      await readFile(
        "supabase/migrations/20261213090400_chem9_rounds.sql",
        "utf8",
      ),
    );
    await db.query("insert into class_students values($1,$2,'approved')", [
      uid(101),
      uid(5),
    ]);
    let room;
    const call = async (a, p = {}) =>
      (
        await db.query("select chem9_live($1,$2) as r", [
          a,
          JSON.stringify({ room, ...p }),
        ])
      ).rows[0].r;
    const q = { prompt: "first", options: ["A", "B", "C", "D"], answer: 1 };
    const cfg = {
      ...q,
      class: uid(101),
      seconds: 30,
      teams: true,
      more: [{ ...q, prompt: "second", answer: 2 }],
    };
    await as(1);
    await assert.rejects(call("create", { ...cfg, more: [q] }));
    const created = await call("create", cfg);
    room = created.room;
    const pin = created.pin;
    await as(3);
    assert.equal((await call("join", { pin })).players[0].team, 1);
    await as(5);
    assert.equal((await call("join", { pin })).players[1].team, 2);
    await as(1);
    await call("start");
    await as(3);
    await call("answer", { choice: 1, round: 1 });
    const rejoined = await call("join", { pin });
    assert.equal(rejoined.players.length, 2);
    assert.equal(rejoined.players[0].score, 0);
    assert.equal(rejoined.players[0].answered, true);
    assert.equal(rejoined.answer, null);
    await as(1);
    assert.equal((await call("next", { round: 1 })).round, 2);
    await as(3);
    await assert.rejects(call("answer", { choice: 1, round: 1 }));
    const second = await call("read");
    assert.equal(second.prompt, "second");
    assert.equal(second.players[0].score, 1);
    await call("answer", { choice: 2, round: 2 });
    await as(5);
    await call("answer", { choice: 1, round: 2 });
    await as(1);
    assert.deepEqual(
      (await call("finish")).players.map((x) => x.score),
      [2, 0],
    );
    const scores = async () =>
      (
        await db.query(
          "select score,total from chem9_round_scores($1) order by score desc",
          [uid(101)],
        )
      ).rows;
    assert.deepEqual(await scores(), [
      { score: 2, total: 2 },
      { score: 0, total: 2 },
    ]);
    await as(2);
    assert.equal((await scores()).length, 0);
  } finally {
    await db.close();
  }
});
