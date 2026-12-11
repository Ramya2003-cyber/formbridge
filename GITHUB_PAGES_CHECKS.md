# GitHub Pages checks · 11 December 2026

Production URL: https://ramya2003-cyber.github.io/formbridge/

## Live public deployment

Anonymous requests to the page, `agent-manifest.json`, `formbridge.network.json`, `links.json`, `runtime/engine.js`, `bridge/action-bridge.html` and `.well-known/nsdeploy.json` all returned HTTP 200 with `Access-Control-Allow-Origin: *`. JSON and JavaScript MIME types were correct. No sign-in was needed.

The real browser checklist returned 3 listed names, 1 missing-name candidate and 2 review conditions. The WebGPU model loaded on the GitHub origin. The real agent trace showed `readiness_guide`, `evidence_auditor`, `website_check_readiness` and local neural inference. The final UI displayed the AI explanation and complete verified next steps R3, R5 and R6.

## Cross-origin diagnosis

A separate caller page at a different browser origin imported the exact published `formbridge` graph from GitHub and connected to its action bridge. The live deployment exposed **zero actions**. A synthetic request therefore returned no grounded readiness result. Downloadable metadata alone did not establish useful interoperability.

## Prepared fix

Added `dist/bridge/bridge-actions.js` and regenerated `dist/bridge/agent-manifest.json`. The public bridge now exposes one read-only, stateless `check_readiness` action. Its required inputs are caller-supplied newline-separated `requirements` and `documents`; optional `title` is limited to 200 characters. The module imports only the pure checker, never the page state or UI. No visitor's existing workspace can be read.

The network instructions describe caller-supplied inputs. The local inference adapter passes only those explicit fields and asks for them when absent. Neither the bridge nor the adapter has a paid fallback.

## Patched browser result

Tested the actual patched app at `http://127.0.0.1:4181` from a separate caller at `http://127.0.0.1:4180`. After destination consent, the caller loaded the graph, discovered exactly one read-only action, invoked it through the real iframe/message-channel bridge and returned all six source-linked findings with counts **3 / 1 / 2**. The test inference client was explicitly scripted, with no model-provider calls. The production UI's neural inference was tested separately on GitHub.

The diagnostic source is `tests/browser-harness.html`, `tests/browser-harness.js` and `scripts/serve-interop.mjs`. It is kept outside the published `docs` folder. Only fictional sample data was used.

## Deployment still required

The fix is synchronized into `docs/`, ready for GitHub Pages. It has not been pushed by the assistant because the owner chose to perform GitHub publishing. Until the commit is pushed and Pages redeploys, the public site still has the older bridge.

After deployment, repeat the live cross-origin diagnostic against `https://ramya2003-cyber.github.io/formbridge/formbridge`. Full certification against every third-party runtime is not claimed.

No purchase, paid API call, billing configuration or new paid subscription was used. Tests and the real neural model ran locally using the existing device and connection.
