import { LocalEngine } from '/local-engine.js';
import { AgentNetwork } from '/runtime/kernel.js';
import { SAMPLE } from '/domain.js';
import { reportFromMessages, nextEvidenceTool } from '/local-model.js';
let session, engine;
const $ = id => document.getElementById(id);
const fixture = { title: SAMPLE.title, requirements: SAMPLE.requirements, documents: SAMPLE.documents };
const client = { baseUrl: 'browser://protocol-test-only', mock: false, publisherFunded: false,
  async chat({messages, tools = []}) {
    const next = nextEvidenceTool(messages,tools);
    if (next) return { content: '', toolCalls: [{ id: crypto.randomUUID(), type:'function', function: { name: next, arguments: JSON.stringify(next === 'evidence_auditor' ? { request: JSON.stringify(fixture) } : fixture) } }] };
    return { content: messages.filter(m => m.role === 'tool').map(m => m.content).join('\n') || 'NO_GROUNDED_ACTION: the peer exposed no callable readiness checker.', toolCalls: [] };
  }
};
$('inspect').onclick = async () => {
  $('run').disabled = true; session = null;
  const target = new URL($('target').value); $('destination').textContent = `Contact ${target.origin} to load the exact published network and inspect its bridge?`;
  $('consent').hidden = false;
  const allowed = await new Promise(resolve => { $('allow').onclick = () => resolve(true); $('deny').onclick = () => resolve(false); });
  $('consent').hidden = true;
  if (!allowed) { $('result').textContent = 'DECLINED: no peer request was made.'; return; }
  try {
    engine = new LocalEngine({ originUrl: location.origin }, client);
    engine.top = { base: location.origin, manifest: { allowed_peers: [target.origin], peer_policy: {mode:'closed'} }, network: new AgentNetwork({ llm_config:{model_name:'local-test-client'}, tools:[{name:'diagnostic',function:{description:'Protocol test'},tools:[]}] }, 'diagnostic') };
    engine.userRouter = { baseUrl: client.baseUrl, mock: false, publisherFunded: false };
    session = await engine.resolveRemote(target.href, []);
    const catalog = engine.actions.catalog({base:session.base,network:session.network.name});
    $('result').textContent = JSON.stringify({ network:session.network.name, base:session.base, callerModel:session.llm.baseUrl, actionCount:catalog.length, actions:catalog.map(a=>({name:a.name,effect:a.effect})), issues:engine.actions.discoveryIssues },null,2);
    $('run').disabled = false;
  } catch(error) { $('result').textContent = `FAILED: ${error.message}`; }
};
$('run').onclick = async () => {
  $('run').disabled = true;
  try {
    const result = await session.invoke({user_message:{text:JSON.stringify(fixture)},sly_data:{}});
    const text = result.text;
    const report = reportFromMessages([{role:'tool',content:text}]);
    const pass = report?.counts.listed === 3 && report?.counts.missing === 1 && report?.counts.review === 2;
    $('result').textContent = `${pass?'PASS':'FAIL'}: real cross-origin graph execution with scripted, zero-cost inference.\n${report?JSON.stringify(report,null,2):text}`;
  } catch(error) { $('result').textContent = `FAILED: ${error.message}`; }
  finally { $('run').disabled = false; }
};
