// Loaded only after the visitor explicitly chooses on-device inference.
import { WebWorkerMLCEngineHandler } from 'https://esm.sh/@mlc-ai/web-llm@0.2.89?bundle';
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = message => handler.onmessage(message);
