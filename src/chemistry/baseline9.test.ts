import test from 'node:test';
import assert from 'node:assert/strict';
import {ACADEMY_LESSONS as lessons} from '../data/academyLessons';
import {formalEligible,percentage} from '../v9/contracts';

test('Academy identifiers and quiz shape across all grades',()=>{
  assert.equal(lessons.length,229);
  const ids=new Set<string>();
  for(const l of lessons){
    assert.ok(l.learningObjectiveKk?.trim() && l.theorySectionsKk.length);
    assert.equal(l.questions.length,10);
    for(const q of l.questions){
      assert.ok(!ids.has(q.id) && q.promptKk.trim() && q.optionsKk[q.correctIndex]?.trim());
      assert.equal(new Set(q.optionsKk).size,4);
      ids.add(q.id);
    }
  }
  console.log({questions:ids.size,uniquePrompts:new Set(lessons.flatMap(l=>l.questions.map(q=>q.promptKk.trim()))).size,
    missingExample:lessons.filter(l=>!l.workedExampleKk.answerKk||!l.workedExampleKk.problemKk).length});
});
test('formal content needs both reviews and scores need a valid denominator',()=>{
  const item={status:'published' as const,scienceReview:'review-1'};
  assert.equal(formalEligible(item),false);
  assert.equal(formalEligible({...item,pedagogyReview:'review-2'}),true);
  assert.equal(percentage({score:0,max:0}),null);
  assert.equal(percentage({score:11,max:10}),null);
});
