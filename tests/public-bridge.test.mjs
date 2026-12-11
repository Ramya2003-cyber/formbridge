import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicReadinessAction, registerActions } from '../dist/bridge/bridge-actions.js';
import { SAMPLE } from '../dist/domain.js';
import { updateInputs } from '../dist/state.js';
import { ActionRegistry, validateData } from '../dist/runtime/actions.js';
import { BrowserModel } from '../dist/local-model.js';
test('public bridge checks caller-supplied text and never reads the page workspace', () => {
  updateInputs({ title: 'PRIVATE_WORKSPACE_SENTINEL', requirements: 'PRIVATE_REQUIREMENT_SENTINEL', documents: 'PRIVATE_DOCUMENT_SENTINEL' });
  const report = publicReadinessAction.execute({ requirements: SAMPLE.requirements, documents: SAMPLE.documents });
  assert.deepEqual(report.counts, { listed: 3, missing: 1, review: 2 });
  assert.doesNotMatch(JSON.stringify(report), /PRIVATE_.*SENTINEL/);
  assert.match(report.title, /Caller-supplied/);
});
test('public bridge registers exactly one read-only action with bounded input', () => {
  const registry = new ActionRegistry();
  registerActions({ register: definition => registry.register({ base: 'https://example.org/bridge', network: 'formbridge' }, definition) });
  const entries = [...registry.entries.values()]; assert.equal(entries.length, 1);
  assert.equal(entries[0].effect, 'read'); assert.deepEqual(entries[0].callerOrigins, ['*']);
  assert.equal(entries[0].availability, 'bridge');
  assert.throws(() => validateData(publicReadinessAction.inputSchema, {}), /Missing/);
  assert.throws(() => validateData(publicReadinessAction.inputSchema, { requirements: 'a'.repeat(16001), documents: '' }), /Invalid/);
  assert.throws(() => validateData(publicReadinessAction.inputSchema, { requirements: 'CV required.', documents: '', privateContext: 'must not be forwarded' }), /Unexpected/);
});
test('local inference adapter passes only explicitly supplied public checker inputs', async () => {
  const client = new BrowserModel({});
  const tools = [{type:'function',function:{name:'website_check_readiness',parameters:publicReadinessAction.inputSchema}}];
  const result = await client.chat({messages:[{role:'user',content:JSON.stringify({requirements:SAMPLE.requirements,documents:SAMPLE.documents,privateContext:'NOT_FOR_THE_PEER'})}],tools});
  const args = JSON.parse(result.toolCalls[0].function.arguments);
  assert.deepEqual(Object.keys(args).sort(),['documents','requirements']);
  assert.doesNotMatch(JSON.stringify(args),/NOT_FOR_THE_PEER/);
});
test('imported checker asks for explicit inputs instead of reading another workspace', async () => {
  const result = await new BrowserModel({}).chat({messages:[{role:'user',content:'Check someone else’s application.'}],tools:[{function:{name:'website_check_readiness',parameters:publicReadinessAction.inputSchema}}]});
  assert.equal(result.toolCalls.length,0); assert.match(result.content,/cannot read another visitor/);
});
