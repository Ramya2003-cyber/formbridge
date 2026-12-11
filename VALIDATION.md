# Observed validation · 11 December 2026

Latest GitHub Pages check: public HTTP/CORS and real neural workflow passed. The stateless bridge fix is deployed and passed real external-origin browser execution against GitHub Pages. All 26 automated tests passed for this code. See `GITHUB_PAGES_CHECKS.md` for the diagnostic scope and reproduction details.

Follow-up: the signed-in hosted preview and real local neural workflow passed. Added zero-spending and two-origin protocol integration checks; see `SUBMISSION_READINESS.md` for the results and the confirmed anonymous-access blocker. Fixture protocol tests do not certify the hosted application as fully interoperable.

- `node --test "tests/*.test.mjs"`: 14 tests passed after the final source changes. Coverage includes evidence matching, exceptions, unsupported conditions, date handling, quotation verification, input limits, report export, read-only action registration, bounded workflow routing and receipt transport.
- `node scripts/check.mjs`: JavaScript syntax, JSON and generated network checks passed. The intentional CRUSE warning remains because the app uses a fixed interface instead of generated forms.
- Actual browser UI: the fictional example produced three listed-by-name results, one missing-name candidate and two manual-review conditions, with exact source IDs and quotes.
- Actual neural inference: Qwen2.5-0.5B-Instruct-q4f16_1-MLC loaded in a WebGPU worker. No API key or provider account was entered. Cached reloading also worked.
- Actual two-agent run: observed `readiness_guide`, `evidence_auditor`, `website_check_readiness`, then local model inference in the execution trace. The revised model explanation identified the recommendation letter and deadline review. It omitted another review condition, so the final UI also displays complete verified next steps directly from the report.
- Actual download: Save checklist created `formbridge-checklist.md`; its contents were read back and included all six evidence rows, next steps and caveats.

The original attempt at arbitrary model tool selection returned malformed JSON; it was replaced with explicitly bounded routing. An intermediate neural summary incorrectly prioritised already-listed documents; the evidence auditor now transports its exact report without neural rewriting, and the guide receives only pending steps. These observations do not establish general model reliability.

Not yet verified: full Open Agentic Web MVP interoperability, cross-origin composition with another independent site, competition-specific final conformance, unsupported device/browser combinations, and public submission readiness. The generated-file validator is narrower than full protocol conformance.

The app is a working prototype, not a submitted contest entry. Registration, the entrant's own narration, a public URL and final competition review are still required.
