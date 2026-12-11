# FormBridge

A zero-API-cost application readiness workspace for the Open Agentic Web Challenge. Paste requirement lines and document names; get a conservative checklist with exact source quotations. Optional two-agent discussion runs a small open model on the visitor's GPU, inside a browser worker.

Public demo: https://ramya2003-cyber.github.io/formbridge/

## Run

Node.js 22 or newer is the only development dependency. No npm install, account, API key, credit card, database or paid service is required.

```powershell
node scripts/serve.mjs
```

Open http://127.0.0.1:4178. The checklist is available immediately. “Use fictional example” runs the included synthetic example. “Save checklist” exports Markdown to your device.

For optional AI, choose **Load free local model** in a WebGPU-capable browser. This explicitly starts downloading WebLLM 0.2.89 and Qwen2.5-0.5B-Instruct-q4f16_1-MLC from public hosts. The model consumes local GPU memory and download bandwidth. Requests and application text are not sent to an inference provider. The code has no paid provider fallback. Cached assets may be evicted by the browser, causing another download. This is not a guarantee of complete offline operation.

## What is implemented

- Readiness checks for common document categories, preserving source IDs and quotes.
- Review flags for unknown, compound, optional, negated and exception clauses.
- ISO date recognition without inventing a closing time or time zone.
- Plain-text requirements import with size limits; document-name inventory; Markdown export.
- Two-agent declarative network: `readiness_guide` delegates evidence assessment to `evidence_auditor`.
- Four read-only registered actions: `get_requirements`, `get_document_inventory`, `check_readiness`, `verify_evidence`.
- Browser-local inference adapter, bounded tool routing, runtime argument validation, stop control and finite generation limits. Routing is fixed application policy; the small neural model explains checked evidence rather than choosing arbitrary tools.
- Upstream agent runtime, action bridge, generated network and discovery metadata.

## Scope and limitations

This is a **readiness aid**, never an eligibility or acceptance decision. Matching a document name does not inspect its contents or prove validity, signatures, dates, authenticity or acceptance. Requirements should be one condition per line. Unsupported conditions remain for manual review. The example fellowship is fictional.

The 0.5B model is small and can make mistakes or omit details. Source-linked checklist results remain authoritative; AI commentary is labelled, and complete verified next steps are displayed separately. It is not a security boundary against prompt injection. Actions are read-only and there are no application submission, payment, browsing or external-contact tools.

Application inputs and conversations stay in page memory. Reloading clears them. No analytics, application-text storage, cloud database or account is used. Model loading contacts esm.sh, Hugging Face and model-library distribution hosts, which receive normal network metadata. A hosted page also makes normal requests to its host.

The local adapter extends `Engine._compile` without changing upstream runtime files. The standard network is model-independent, but the `browser://webllm` default is an **application extension**, not a standard HTTP inference endpoint. Another site's runtime needs its own inference configuration to run this graph. Private page data is never shared. The bridge exposes only a stateless checker for inputs explicitly supplied by the caller. Real two-origin browser execution of the patched bridge passed with a scripted test inference client; see `GITHUB_PAGES_CHECKS.md` for the production deployment status and limits. Do not claim full conformance from generated-file checks alone.

## Checks

```powershell
node --test "tests/*.test.mjs"
node scripts/check.mjs
```

Regenerate public artifacts after editing the HOCON or manifest:

```powershell
node vendor/agentify/scripts/build_network.mjs dist/formbridge.hocon --manifest dist/agent-manifest.json
```

The upstream builder warning about omitted CRUSE is intentional: FormBridge uses its own fixed accessible interface, not generated forms. Neural inference and browser/device compatibility require an actual browser run in addition to these checks. See `VALIDATION.md` for observed results.

## Publishing

`dist/` is a static bundle. Local serving sets CORS for public artifacts. On another static host, configure CORS for `agent-manifest.json`, `formbridge.network.json`, `links.json` and discovery metadata. The published network URL is the site base followed by `formbridge`; the manifest lives at that same base. Do not publish application inputs or credentials.

The Site identity is in `.openai/hosting.json`. Owner-private hosting is a preview and is not sufficient for the competition's public URL requirement.

The GitHub Pages site is public and its agent files are anonymously accessible with CORS headers. The stateless bridge is deployed and passed the real cross-origin browser check. See `GITHUB_PAGES_CHECKS.md` for the verified scope and limits. The earlier Sites preview findings in `SUBMISSION_READINESS.md` are historical.

For GitHub Pages, copy the contents of `dist/` into `docs/`, retain `docs/.nojekyll`, commit and push to `github main`. Pages publishes `main`'s `/docs` folder. After changing network instructions or metadata, regenerate artifacts before copying.

## Attribution

Application code: MIT (`LICENSE`). Copied runtime and vendored network builder: Cognizant agentic-web, Apache-2.0 (`AGENTIC-WEB-LICENSE` and runtime `LICENSE.txt`), source commit `845c2806f84c86d7d653c50ed577fda670ce138f`. Upstream source: https://github.com/cognizant-ai-labs/agentic-web. The included runtime is copied unchanged. WebLLM is loaded from the public package registry CDN; model licensing remains with the respective model publisher.
