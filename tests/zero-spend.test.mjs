import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BrowserModel } from '../dist/local-model.js';
import { LocalEngine } from '../dist/local-engine.js';
import { checkApplication, SAMPLE } from '../dist/domain.js';
const report = checkApplication(SAMPLE.requirements, SAMPLE.documents);
const completedAudit = [
  { role: 'user', content: 'What should I prepare next?' },
  { role: 'tool', name: 'evidence_auditor', content: JSON.stringify({ text: JSON.stringify(report) }) }
];
const guideTools = [{ function: { name: 'evidence_auditor' } }];
test('real inference adapter uses the injected local engine, with no HTTP inference path', async () => {
  let request;
  const local = { chat: { completions: { async *create(input) { request = input; yield { choices: [{ delta: { content: 'Prepare the recommendation letter (R3).' } }] }; } } } };
  const client = new BrowserModel(local);
  const result = await client.chat({ messages: completedAudit, tools: guideTools });
  assert.equal(client.baseUrl, 'browser://webllm');
  assert.equal(result.toolCalls.length, 0);
  assert.match(result.content, /recommendation letter/);
  const prompt = request.messages.at(-1).content;
  assert.match(prompt, /R3: Prepare or locate Recommendation letter/);
  assert.match(prompt, /R5:/); assert.match(prompt, /R6:/);
  assert.doesNotMatch(prompt, /identity-card\.pdf|academic-transcript\.pdf/);
  assert.equal(request.max_tokens, 180);
});
test('local inference errors propagate without retrying through a paid provider', async () => {
  let calls = 0;
  const local = { chat: { completions: { async *create() { calls++; throw new Error('Test device failure'); } } } };
  await assert.rejects(new BrowserModel(local).chat({ messages: completedAudit, tools: guideTools }), /Test device failure/);
  assert.equal(calls, 1);
});
test('stopping a run prevents further tool routing or inference', async () => {
  let interrupts = 0;
  const client = new BrowserModel({ interruptGenerate() { interrupts++; } });
  client.stop();
  await assert.rejects(client.chat({ messages: [], tools: guideTools }), /Stopped/);
  assert.equal(interrupts, 1);
});
test('a local engine supplies the same local model to top and composed networks', async () => {
  const { Engine } = await import('../dist/runtime/engine.js');
  const original = Engine.prototype._compile;
  const localModel = { baseUrl: 'browser://webllm' };
  // Isolate the transport-injection seam; no provider or network is contacted.
  Engine.prototype._compile = async () => ({ network: 'fixture', llm: { baseUrl: 'https://provider.invalid' } });
  try { const engine = new LocalEngine({ originUrl: 'http://127.0.0.1' }, localModel); assert.equal((await engine._compile()).llm, localModel); }
  finally { Engine.prototype._compile = original; }
});
