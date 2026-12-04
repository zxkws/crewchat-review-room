import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runRoom} from './workflow.mjs';

test('sends proposal to reviewer and both messages to decision maker', async () => {
  const seen = [];
  const room = await runRoom('Keep ticket policy readable', async (agent, prompt) => {
    const p = JSON.parse(prompt);
    seen.push([agent,p.role,p.previous.map(x=>x.text)]);
    return p.role === 'review' ? 'Review only. Do not add a fourth step.' : p.role;
  });
  assert.deepEqual(seen,[['codex','proposal',[]],['gemini','review',['proposal']],['codex','decision',['proposal','Review only. Do not add a fourth step.']]]);
  assert.equal(room.events.length,3);
});

test('stops when reviewer has no answer instead of showing a fake decision', async () => {
  const called=[];
  await assert.rejects(runRoom('Review this', async (agent) => {called.push(agent);return agent==='gemini'?'  ':'proposal';}), /no text during review/);
  assert.deepEqual(called,['codex','gemini']);
});

test('does not invoke a model for blank tasks', async () => {
  await assert.rejects(runRoom(' ', () => assert.fail('must not run')), /Enter a task/);
});

import {normalizeTranscript, remainingSteps} from './transcript.mjs';
test('Kiro validator keeps only the expected transcript fields', () => {
  const events=[['codex','proposal'],['gemini','review'],['codex','decision']].map(([agent,role])=>({agent,role,text:'valid',extra:'discard'}));
  const result=normalizeTranscript({task:'test',events,unknown:true});
  assert.deepEqual(Object.keys(result),['task','events']);
  assert.deepEqual(Object.keys(result.events[0]),['agent','role','text']);
  assert.equal(remainingSteps(result.events,2),1);
  assert.throws(()=>normalizeTranscript({task:'test',events:[events[1],events[0],events[2]]}), /Event 1/);
  assert.throws(()=>normalizeTranscript({task:'test',events:[...events.slice(0,2),{...events[2],text:' '}]}), /non-blank/);
});
