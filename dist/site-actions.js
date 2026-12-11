import { page } from './state.js';
export function registerActions(registry) {
  const descriptions = {
    get_requirements: 'Read the requirements currently entered on this page. Each quote has a source ID. Read before answering.',
    get_document_inventory: 'Read document names currently entered on this page. Names do not prove contents or validity.',
    check_readiness: 'Compare current requirements with document names using conservative evidence checks. Returns exact source quotes, missing-name candidates, and conditions for manual review. Not an eligibility decision.',
    verify_evidence: 'Verify source IDs and exact quotations against the current requirements. Use before presenting quoted evidence.'
  };
  for (const [name, execute] of Object.entries(page)) registry.register({ name, description: descriptions[name], effect: 'read',
    inputSchema: name === 'verify_evidence' ? { type: 'object', properties: { evidence: { type: 'array', maxItems: 60, items: { type: 'object', properties: { id: { type: 'string' }, quote: { type: 'string', maxLength: 16000 } }, required: ['id', 'quote'], additionalProperties: false } } }, required: ['evidence'], additionalProperties: false } : { type: 'object', properties: {}, additionalProperties: false }, execute });
}
