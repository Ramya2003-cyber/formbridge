import { checkApplication, SAMPLE, verifyEvidence } from './domain.js';
export const state = { title: SAMPLE.title, requirements: SAMPLE.requirements, documents: SAMPLE.documents, revision: 0, report: null };
export function updateInputs({ title, requirements, documents }) {
  Object.assign(state, { title, requirements, documents, report: null, revision: state.revision + 1 });
}
export function getReport() { return checkApplication(state.requirements, state.documents, { title: state.title }); }
export const page = {
  get_requirements: () => ({ revision: state.revision, requirements: getReport().findings.map(x => ({ id: x.id, quote: x.quote })) }),
  get_document_inventory: () => ({ revision: state.revision, documents: getReport().inventory, warning: 'Names only. Contents are not inspected.' }),
  check_readiness: () => getReport(),
  verify_evidence: ({ evidence }) => verifyEvidence(evidence, getReport())
};
