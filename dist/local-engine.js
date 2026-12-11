// Application extension: upstream runtime files are copied unchanged.
import { Engine } from './runtime/engine.js';
export class LocalEngine extends Engine {
  constructor(options, localModel) { super(options); this.localModel = localModel; }
  async _compile(...args) {
    const compiled = await super._compile(...args);
    // Replace the transport at the documented LlmClient interface, before any turn.
    // No API key, HTTP inference endpoint, cloud fallback, or provider account exists.
    return { ...compiled, llm: this.localModel };
  }
}
