import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const { data } = JSON.parse(readFileSync(
  new URL('../.evidence/acceptance/evidence-acceptance.json', import.meta.url), 'utf8',
));

function writes(id) {
  const flow = data.flows.find(flow => flow.id === id);
  assert.ok(flow, 'Missing flow ' + id);
  return Object.fromEntries(flow.steps
    .filter(step => step.route.method.toUpperCase() === 'POST')
    .map(step => {
      const example = data.examples[step.exampleRef];
      return [example.origin.stepRef, example.value];
    }));
}

test('one outcome credits both targets and locks the reviewed quarter', () => {
  const s = writes('credit-quarter-and-year');
  assert.notEqual(s.quarter.id, s.annual.id);
  assert.deepEqual(new Set(s.achieved.request_ids), new Set([s.quarter.id, s.annual.id]));
  for (const target of ['quarter', 'annual']) {
    const proof = s[target + '-confirmed'];
    assert.equal(proof.request_id, s[target].id);
    assert.equal(s.achieved[target + '_confirmation_id'], proof.id);
  }
  assert.equal(s.reviewed.achievement_id, s.achieved.id);
  assert.equal(s.lock.review_id, s.reviewed.id);
});
