// Evidence checks are deliberately independent of the language model.
export const LIMITS = Object.freeze({ characters: 16000, lines: 60, fileBytes: 65536 });
export const SAMPLE = Object.freeze({
  title: 'Community Learning Fellowship · fictional example',
  requirements: 'Proof of identity is required.\nProvide your latest academic transcript.\nSubmit a signed recommendation letter.\nA portfolio of previous work is required.\nApplications close on 2027-01-08.\nApplicants must be enrolled in an undergraduate programme.',
  documents: 'identity-card.pdf\nlatest-academic-transcript.pdf\nportfolio.pdf'
});
const GROUPS = [
  { id: 'identity', label: 'Proof of identity', pattern: /\b(identity|identification|passport|id card|aadhaar)\b/i, aliases: ['identity', 'identification', 'passport', 'id card', 'aadhaar'] },
  { id: 'transcript', label: 'Academic transcript', pattern: /\b(transcript|mark ?sheet|academic record)\b/i, aliases: ['transcript', 'marksheet', 'mark sheet', 'academic record'] },
  { id: 'recommendation', label: 'Recommendation letter', pattern: /\b(recommendation|reference letter|referee letter)\b/i, aliases: ['recommendation', 'reference letter', 'referee letter'] },
  { id: 'portfolio', label: 'Portfolio', pattern: /\bportfolio\b/i, aliases: ['portfolio'] },
  { id: 'cv', label: 'CV or résumé', pattern: /\b(cv|resume|résumé|curriculum vitae)\b/i, aliases: ['cv', 'resume', 'résumé', 'curriculum vitae'] },
  { id: 'income', label: 'Income certificate', pattern: /\b(income certificate|proof of income)\b/i, aliases: ['income certificate', 'proof of income'] },
  { id: 'enrollment', label: 'Enrollment certificate', pattern: /\b(enrollment certificate|enrolment certificate|proof of enrollment|proof of enrolment)\b/i, aliases: ['enrollment certificate', 'enrolment certificate', 'proof of enrollment', 'proof of enrolment'] },
  { id: 'statement', label: 'Personal statement', pattern: /\b(personal statement|statement of purpose|motivation letter)\b/i, aliases: ['personal statement', 'statement of purpose', 'motivation letter'] }
];
const normalize = value => String(value).normalize('NFKC').toLocaleLowerCase('en').replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim();
function hasPhrase(name, phrase) { return (` ${normalize(name)} `).includes(` ${phrase} `); }
export function lines(text) {
  if (typeof text !== 'string' || text.length > LIMITS.characters) throw new Error(`Use no more than ${LIMITS.characters.toLocaleString()} characters per box.`);
  const entries = text.split(/\r?\n/).map((value, index) => ({ line: index + 1, text: value.trim().replace(/^[•*\-]\s+/, '') })).filter(x => x.text);
  if (entries.length > LIMITS.lines) throw new Error(`Use no more than ${LIMITS.lines} non-empty lines per box.`);
  return entries;
}
export function checkApplication(requirements, documents, { title = 'Application readiness review', now = new Date() } = {}) {
  const sources = lines(requirements);
  const inventory = lines(documents).map(x => x.text);
  if (!sources.length) throw new Error('Add at least one requirement before checking.');
  const today = now.toISOString().slice(0, 10);
  const findings = sources.map(source => {
    const base = { id: `R${source.line}`, line: source.line, quote: source.text, status: 'review', label: 'Check manually', reason: 'This condition needs a person to verify it.', documents: [] };
    // Compound, optional and negated clauses cannot be reduced to a single document match.
    if (/\b(not required|not needed|do not|does not|need not|optional|unless|either|except|or equivalent)\b/i.test(source.text)) return { ...base, reason: 'This line contains a qualification or exception. Read the complete condition.' };
    const dates = [...source.text.matchAll(/\b(\d{4}-\d{2}-\d{2})\b/g)].map(m => m[1]);
    if (/\b(deadline|close|closes|closing|due|before|until)\b/i.test(source.text) && dates.length === 1) {
      const date = dates[0];
      if (!Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date) return { ...base, label: 'Stated deadline', deadline: date, reason: date < today ? `The stated date ${date} is in the past. Confirm with the organiser.` : `The source states ${date}. Confirm its time zone and exact closing time.` };
      return { ...base, reason: 'The stated date is invalid. Check the original source.' };
    }
    const groups = GROUPS.filter(g => g.pattern.test(source.text));
    if (groups.length !== 1) return { ...base, reason: groups.length > 1 ? 'Several document types appear in this line. Split it into separate requirements or review the alternatives.' : base.reason };
    const group = groups[0];
    const matches = inventory.filter(name => group.aliases.some(alias => hasPhrase(name.replace(/\.[a-z0-9]{1,6}$/i, ''), alias)));
    return { ...base, label: group.label, status: matches.length ? 'listed' : 'missing', documents: matches,
      reason: matches.length ? 'A matching document name is listed. Contents, validity, signatures and acceptance have not been verified.' : 'No matching document name was found in your inventory. Check alternative names before treating it as missing.' };
  });
  return { version: 1, title: String(title).slice(0, 200), checkedOn: today, findings, inventory,
    counts: { listed: findings.filter(x => x.status === 'listed').length, missing: findings.filter(x => x.status === 'missing').length, review: findings.filter(x => x.status === 'review').length },
    scope: 'Readiness aid only. Document names are not proof of validity or eligibility. No application is submitted.' };
}
export function verifyEvidence(candidates, report) {
  if (!Array.isArray(candidates)) throw new Error('Evidence must be a list.');
  return candidates.map(item => {
    const source = report.findings.find(x => x.id === item.id);
    return { ...item, verified: !!source && item.quote === source.quote, reason: !source ? 'Unknown source ID.' : item.quote !== source.quote ? 'Quote does not exactly match the source.' : 'Exact source quote verified.' };
  });
}
const safeCell = text => String(text).replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|');
export function nextStepsText(report) {
  const pending = report.findings.filter(x => x.status !== 'listed');
  return pending.length ? pending.map(x => `${x.id} · ${x.label}: ${x.reason}`).join('\n\n') : 'No missing-name candidates or review conditions were identified. Check document contents and acceptance requirements yourself.';
}
export function toMarkdown(report) {
  return [`# ${report.title.replace(/[\r\n]/g, ' ')}`, '', `Checked: ${report.checkedOn}`, '', report.scope, '', '| Source | Finding | Status | Evidence |', '| --- | --- | --- | --- |',
    ...report.findings.map(x => `| ${x.id} | ${safeCell(x.label)} | ${x.status} | ${safeCell(x.quote)} |`), '', '## Next steps', '',
    ...report.findings.filter(x => x.status !== 'listed').map(x => `- ${x.id}: ${x.label}. ${x.reason}`), '', '## Listed document names', '', ...report.inventory.map(x => `- ${safeCell(x)}`), '', 'Generated locally by FormBridge.'].join('\n');
}
