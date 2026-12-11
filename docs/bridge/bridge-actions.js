// Public, stateless capability. This module never imports state.js or app.js.
// It receives only the data a caller explicitly supplies for this one check.
import { checkApplication, LIMITS } from '../domain.js';
export const publicReadinessAction = {
  name: 'check_readiness',
  description: 'Check requirements against document names explicitly supplied by this caller. Required: requirements and documents as newline-separated text. Optional: title. Returns source-linked findings. Does not read another visitor\'s page, validate document contents, decide eligibility, store data, submit an application, or make an external request.',
  effect: 'read',
  availability: 'bridge',
  callerOrigins: ['*'],
  inputSchema: {
    type: 'object',
    properties: {
      requirements: { type: 'string', minLength: 1, maxLength: LIMITS.characters },
      documents: { type: 'string', maxLength: LIMITS.characters },
      title: { type: 'string', maxLength: 200 }
    },
    required: ['requirements', 'documents'], additionalProperties: false
  },
  execute: ({ requirements, documents, title }) => checkApplication(requirements, documents, { title: title || 'Caller-supplied application review' })
};
export function registerActions(registry) { registry.register(publicReadinessAction); }
