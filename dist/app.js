import { SAMPLE, LIMITS, toMarkdown, nextStepsText } from './domain.js';
import { state, updateInputs, getReport } from './state.js';
const $ = selector => document.querySelector(selector);
let model, engine, running = false, loading = false;
const tags = { listed: 'Listed by name', missing: 'Not found by name', review: 'Needs review' };
function node(tag, text, className) { const element = document.createElement(tag); if (text !== undefined) element.textContent = text; if (className) element.className = className; return element; }
function status(text, error = false) { $('#form-status').textContent = text; $('#form-status').classList.toggle('error', error); }
function sync() {
  updateInputs({ title: $('#application-title').value || 'Application readiness review', requirements: $('#requirements').value, documents: $('#documents').value });
  if (engine) engine.history = [];
  $('#chat-log').replaceChildren(); $('#trace-log').replaceChildren();
  $('#download').disabled = true;
}
function fill(sample) { $('#application-title').value = sample.title; $('#requirements').value = sample.requirements; $('#documents').value = sample.documents; sync(); }
function render(report) {
  const counts = node('div', undefined, 'counts');
  for (const key of ['listed', 'missing', 'review']) { const count = node('div', undefined, 'count'); count.append(node('strong', report.counts[key]), node('span', tags[key])); counts.append(count); }
  const list = node('ol', undefined, 'findings');
  for (const finding of report.findings) {
    const item = node('li', undefined, 'finding'); item.dataset.status = finding.status;
    const heading = node('div', undefined, 'finding-head'); heading.append(node('h4', finding.label), node('span', tags[finding.status], 'tag'));
    const quote = node('blockquote', finding.quote); quote.append(node('br'), node('cite', `${finding.id} · requirement line ${finding.line}`));
    item.append(heading, node('p', finding.reason), quote);
    if (finding.documents.length) item.append(node('p', finding.documents.join(', '), 'matched'));
    list.append(item);
  }
  $('#results').replaceChildren(counts, list, node('p', report.scope, 'report-note'));
}
function runCheck() {
  try { sync(); const report = getReport(); state.report = report; render(report); $('#download').disabled = false; status(`Checked ${report.findings.length} requirement lines locally. No data was uploaded.`); return report; }
  catch (error) { $('#results').replaceChildren(node('p', error.message, 'report-note')); status(error.message, true); return null; }
}
$('#review-form').addEventListener('submit', event => { event.preventDefault(); runCheck(); });
$('#load-example').addEventListener('click', () => { fill(SAMPLE); runCheck(); status('Fictional example loaded. It is not a real fellowship or opportunity.'); });
$('#clear').addEventListener('click', () => { fill({ title: '', requirements: '', documents: '' }); $('#results').replaceChildren(node('p', 'Workspace cleared. Add requirements to start again.', 'report-note')); status('Cleared from this page. No application data is stored by FormBridge.'); });
for (const input of ['#application-title', '#requirements', '#documents']) $(input).addEventListener('input', () => { sync(); $('#results').replaceChildren(node('p', 'Inputs changed. Run a new check to refresh the checklist.', 'report-note')); });
$('#requirements-file').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try { if (!file.name.toLowerCase().endsWith('.txt') || file.size > LIMITS.fileBytes) throw new Error('Choose a plain .txt file smaller than 64 KB.'); const text = await file.text(); if (text.length > LIMITS.characters) throw new Error('The file contains too much text. Keep it under 16,000 characters.'); $('#requirements').value = text; sync(); $('#results').replaceChildren(node('p', 'Requirements imported. Run a new check.', 'report-note')); status('Text imported locally. Nothing was uploaded.'); } catch (error) { status(error.message, true); } finally { event.target.value = ''; }
});
$('#download').addEventListener('click', () => {
  if (!state.report) return;
  const url = URL.createObjectURL(new Blob([toMarkdown(state.report)], { type: 'text/markdown;charset=utf-8' }));
  const link = node('a'); link.href = url; link.download = 'formbridge-checklist.md'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});
function message(who, text) { const item = node('div', undefined, `message ${who === 'You' ? 'user' : 'agent'}`); item.append(node('strong', who), node('span', text)); $('#chat-log').append(item); item.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return item; }
function setRunning(value) { running = value; $('#send').disabled = value || !engine; $('#chat-input').disabled = value || !engine; $('#stop').hidden = !value; for (const id of ['#requirements','#documents','#application-title','#load-example','#clear','#requirements-file','#review-form button[type="submit"]']) $(id).disabled = value; }
$('#load-model').addEventListener('click', async () => {
  if (loading || model) return;
  loading = true; $('#load-model').disabled = true; $('#model-progress').hidden = false;
  $('#model-status').textContent = 'Checking WebGPU and loading the free model. First download may take several minutes.';
  try {
    const { BrowserModel } = await import('./local-model.js');
    model = await BrowserModel.create(info => { $('#model-progress').value = info.progress; $('#model-status').textContent = info.text; });
    const [{ LocalEngine }, { TraceBus }] = await Promise.all([import('./local-engine.js'), import('./runtime/trace.js')]);
    const trace = new TraceBus(); model.trace = trace;
    trace.addEventListener('event', event => {
      const e = event.detail;
      if (e.phase === 'start' && ['agent','local_inference','tool'].includes(e.kind)) { const item = node('li', e.agent ? `Agent: ${e.agent}` : `Local step: ${e.tool || e.action || e.kind}`); $('#trace-log').append(item); if ($('#trace-log').children.length > 100) $('#trace-log').firstElementChild.remove(); }
    });
    engine = new LocalEngine({ originUrl: new URL('./', import.meta.url).href, trace, sandboxWorkerUrl: new URL('./runtime/sandbox-worker.js', import.meta.url).href }, model);
    await engine.loadTop();
    // Every registered operation is read-only. No remote contacts are allowed.
    engine.onConsent = async () => 'decline';
    engine.onActionConfirm = async () => false;
    $('#ai-badge').textContent = 'Running on this device'; $('#model-status').textContent = 'Local model ready. Application text is processed on this device; no inference API is called.'; $('#load-model').textContent = 'Local model ready'; setRunning(false);
    message('FormBridge', 'I can discuss the evidence in your checklist. I cannot verify document contents or submit an application.');
  } catch (error) { model = null; engine = null; $('#model-status').textContent = `${error.message} No cloud fallback was used. You can still use Check readiness.`; $('#model-status').classList.add('error'); $('#load-model').disabled = false; }
  finally { loading = false; $('#model-progress').hidden = true; }
});
$('#chat-form').addEventListener('submit', async event => {
  event.preventDefault(); const text = $('#chat-input').value.trim(); if (!engine || running || !text) return;
  if (!state.report && !runCheck()) return;
  $('#chat-input').value = ''; message('You', text); setRunning(true); model.stopped = false;
  $('#model-status').textContent = 'Agents are checking the local evidence. You can stop at any time.';
  try { const result = await engine.runTurn(text); if (!result.text.trim()) throw new Error('The local model reached its step limit without a final answer. Read the evidence checklist above.'); message('FormBridge · AI explanation', result.text); message('Verified next steps · from your checklist', nextStepsText(state.report)); $('#model-status').textContent = 'Finished locally. The verified next steps preserve the complete checklist even when the small model omits details.'; }
  catch (error) { message('FormBridge', error.message); $('#model-status').textContent = 'The AI discussion did not complete. The evidence checklist remains available.'; engine.history = []; }
  finally { setRunning(false); $('#chat-input').focus(); }
});
$('#stop').addEventListener('click', () => { model?.stop(); $('#model-status').textContent = 'Stopping local generation…'; });
fill(SAMPLE);
