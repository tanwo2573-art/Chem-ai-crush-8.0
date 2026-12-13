import test from 'node:test';
import assert from 'node:assert/strict';
import { assessment,lessonTopics } from '../data/lessonMaterials';
import { wordBlob } from '../components/teacher/materialExport';

test('all 28 grade/track/quarter combinations have objectives and tasks',()=>{
  const groups = new Set<string>();
  for(const t of lessonTopics){
    groups.add([t.lesson.grade,t.lesson.track,t.quarter].join('/'));
    assert.ok(t.learningObjectiveText.trim());
    const sheet=assessment([t.lesson],5,false);
    assert.ok(!sheet.includes('Мұғалімге арналған жауаптар'));
    assert.ok(sheet.includes(t.lesson.questions[0].promptKk));
    assert.match(assessment([t.lesson],10,true),/Мұғалімге арналған жауаптар/);
  }
  assert.equal(groups.size,28);
  assert.equal(new Set(lessonTopics.map(t=>t.id)).size,229);
});
test('DOCX uses an OOXML ZIP container', async()=>{
  const blob=await wordBlob('Химия\nҚМЖ');
  assert.equal(await blob.slice(0,2).text(),'PK');
});
