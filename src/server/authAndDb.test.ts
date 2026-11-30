/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGradebookCsv,
  escapeCsvCell,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './authAndDb.ts';

test('hashes password with random salt and verifies securely', () => {
  const { salt, hash } = hashPassword('ChemCrush2026!');
  assert.ok(salt.length >= 16);
  assert.ok(hash.length >= 64);
  assert.equal(verifyPassword('ChemCrush2026!', salt, hash), true);
  assert.equal(verifyPassword('WrongPass123!', salt, hash), false);
});

test('signs and verifies HMAC session tokens and rejects tampering', () => {
  const token = signSessionToken({
    id: 'user-1',
    fullName: 'Айжан Сәтбаева',
    email: 'aizhan@school.kz',
    role: 'teacher',
    createdAt: new Date().toISOString(),
  });

  const payload = verifySessionToken(token);
  assert.ok(payload);
  assert.equal(payload.sub, 'user-1');
  assert.equal(payload.role, 'teacher');

  const tampered = `${token.slice(0, -3)}xxx`;
  assert.equal(verifySessionToken(tampered), null);
});

test('escapes CSV formula injection and writes UTF-8 BOM', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  const csv = buildGradebookCsv([
    {
      classroomName: '8А сынып',
      studentName: 'Ерлан Нұрланұлы',
      email: 'erlan@school.kz',
      academyCompleted: 4,
      academyAvgScore: 8.5,
      untAttempts: 2,
      untLatestPct: 85,
      olympiadSolved: 3,
      feedbackCount: 1,
    },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('8А сынып'));
  assert.ok(csv.includes('Ерлан Нұрланұлы'));
});
