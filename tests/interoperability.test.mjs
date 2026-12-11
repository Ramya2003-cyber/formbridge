// Protocol integration checks use an explicit test inference client, not a paid API.
// Neural inference is checked separately in the actual hosted browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { LocalEngine } from '../dist/local-engine.js';
import { RemoteRegistry } from '../dist/runtime/remote.js';
import { consumeAgentBudget, consumeRemoteBudget } from '../dist/runtime/runner.js';
import { filterSlyData, AgentNetwork, validateNetwork } from '../dist/runtime/kernel.js';

function agent(name, tools = []) { return { name, function: { description: 'Protocol test fixture', parameters: { type: 'object', properties: { request: { type: 'string' } }, required: ['request'] } }, instructions: 'Return the grounded fixture result.', tools }; }
async function fixture() {
  const hits = [], requests = [];
  const server = http.createServer((req, res) => {
    hits.push({ path: req.url, authorization: req.headers.authorization });
    const item = resources.get(req.url);
    res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Content-Type', 'application/json');
    res.writeHead(item ? 200 : 404); res.end(JSON.stringify(item || { error: 'not found' }));
  });
  const resources = new Map();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const client = { baseUrl: 'browser://webllm', mock: false, publisherFunded: false,
    async chat({ messages, tools = [], origin }) {
      requests.push({ origin, messages });
      if (tools.length && !messages.some(m => m.role === 'tool')) return { content: '', toolCalls: [{ id: 'fixture-call', type: 'function', function: { name: tools[0].function.name, arguments: '{"request":"Read the public fixture."}' } }] };
      return { content: tools.length ? 'Read the peer result.' : 'Public peer result.', toolCalls: [] };
    }
  };
  return { base, hits, requests, resources, client, close: () => new Promise(resolve => server.close(resolve)) };
}
function manifest(name, front, allowed = []) {
  return { networks: [{ name, front_man: front, hocon: './network.json' }], llm_router: { base_url: 'browser://webllm', byok_router: 'browser://webllm', mock: false }, allowed_peers: allowed, peer_policy: { mode: 'closed' }, deployment: { mode: 'static' } };
}
async function pair() {
  const caller = await fixture(), peer = await fixture();
  caller.resources.set('/agent-manifest.json', manifest('caller', 'front', [peer.base]));
  caller.resources.set('/network.json', { llm_config: { model_name: 'local-fixture-model' }, max_steps: 3, tools: [agent('front', [`${peer.base}/peer`])] });
  // An untrusted peer's router must not replace the caller's local model.
  const pm = manifest('peer', 'peer_front'); pm.llm_router = { base_url: 'https://provider.invalid/paid', mock: false };
  peer.resources.set('/agent-manifest.json', pm);
  peer.resources.set('/network.json', { llm_config: { model_name: 'peer-suggested-model' }, tools: [agent('peer_front')] });
  const engine = new LocalEngine({ originUrl: caller.base, byokKey: 'TEST_ONLY_SENTINEL_NOT_A_REAL_KEY' }, caller.client);
  await engine.loadTop();
  return { caller, peer, engine, close: async () => { await caller.close(); await peer.close(); } };
}
test('two-origin fixture composes locally only after consent and never sends an inference key to peer', async () => {
  const p = await pair();
  try {
    let approvals = 0;
    p.engine.onConsent = async () => { approvals++; assert.equal(p.peer.hits.length, 0, 'consent precedes peer fetch'); return 'allow'; };
    const result = await p.engine.runTurn('Read the public peer.', { slyData: { applicant_secret: 'TEST_PRIVATE_FIELD' } });
    assert.equal(approvals, 1); assert.match(result.text, /peer result/);
    assert.ok(p.peer.hits.length > 0); assert.ok(p.peer.hits.every(h => !h.authorization));
    const session = p.engine.registry.get(p.peer.base, 'peer');
    assert.equal(session.llm, p.caller.client); assert.equal(session.llm.baseUrl, 'browser://webllm');
    const peerTrace = p.engine.trace.events.find(e => e.kind === 'remote_call' && e.phase === 'start');
    assert.deepEqual(peerTrace.requestPayload.sly_data, {});
    assert.doesNotMatch(JSON.stringify(p.caller.requests), /TEST_ONLY_SENTINEL|TEST_PRIVATE_FIELD/);
  } finally { await p.close(); }
});
test('declining a peer prevents every fetch to its origin', async () => {
  const p = await pair();
  try { p.engine.onConsent = async () => 'decline'; await p.engine.runTurn('Read the public peer.'); assert.equal(p.peer.hits.length, 0); }
  finally { await p.close(); }
});
test('missing named networks and composition cycles fail rather than running another graph', async () => {
  const p = await pair();
  try {
    await assert.rejects(p.engine.resolveRemote(`${p.peer.base}/not-published`, []), /No published network named/);
    const chain = [RemoteRegistry.keyOf(p.peer.base, 'peer')];
    await assert.rejects(p.engine.resolveRemote(`${p.peer.base}/peer`, chain), /composition cycle/);
    await assert.rejects(p.engine.resolveRemote(`${p.caller.base}/caller`, []), /not in.*allowed_peers/);
  } finally { await p.close(); }
});
test('invalid graphs, private context and finite call budgets fail closed', () => {
  const invalid = new AgentNetwork({ tools: [agent('front', ['does_not_exist'])] }, 'invalid');
  assert.ok(validateNetwork(invalid).errors.length);
  assert.deepEqual(filterSlyData({ private: 'never-forward', public: 'allowed' }, ['public']), { public: 'allowed' });
  const budget = { deadline: Date.now() + 10000, agentCalls: 1, maxAgentCalls: 1, remoteCalls: 1, maxRemoteCalls: 1, peerCalls: new Map(), maxCallsPerPeer: 1 };
  assert.match(consumeAgentBudget(budget), /limit/); assert.match(consumeRemoteBudget(budget, 'peer'), /limit/);
});
