# FormBridge submission readiness · 11 December 2026

**Latest status:** the GitHub Pages deployment is public; the old private-preview access blocker below is historical. A real external-origin check found an empty action bridge. A stateless checker fix passed the actual two-origin browser test and is prepared in `docs/`, awaiting the owner's GitHub push. See `GITHUB_PAGES_CHECKS.md`. Public-site interoperability must be retested after that deployment; the entrant video and final submission are still outstanding.

## Hosted preview check

URL: https://formbridge-local-first.ramyasri08082003.chatgpt.site/

The signed-in hosted preview was tested successfully. The six-line synthetic example produced three filename matches, one missing-name candidate and two manual-review conditions. The local WebGPU model loaded, and the real trace showed the readiness guide delegating to the evidence auditor, calling `website_check_readiness`, then performing local inference. The final response displayed both labelled AI commentary and all three verified next steps (R3, R5, R6). No browser console errors were reported.

The small model omits details, so its explanation is not the checklist's source of truth. The deterministic report remains available and complete.

## Zero-spending check

No purchase, payment, paid API account, API key, billing setup or new paid subscription was used for these checks. Inference uses the visitor's existing device. The model/runtime download uses the existing internet connection and local cache; ordinary connectivity and electricity are outside the app's control.

The application has no paid inference fallback. Tests exercise local generation failure, stop behavior, fixed tool routing and local-client injection without contacting any model provider. The inherited runtime contains unused provider integrations, but FormBridge does not expose those settings and its application engine substitutes the local client before any inference call.

## Protocol and public-access checks

| Check | Observed result | Limit |
| --- | --- | --- |
| Declarative two-agent graph | Pass: upstream build/check | Does not establish full protocol conformance |
| Browser execution and grounded page action | Pass: real hosted workflow | Tested on this browser/device |
| Keyless local inference | Pass: real hosted WebGPU inference | Requires supported hardware and model download |
| Two-origin composition | Pass in an HTTP integration fixture | Uses an explicit test inference client, not the hosted UI |
| Consent before peer fetch; denied peer gets no fetch | Pass in integration fixture | The production UI deliberately has no external peer workflow |
| Exact network selection, cycle rejection, private context, bounded calls | Pass in integration tests | Reusable runtime checks, not a claim about every external site |
| Peer cannot replace the caller's inference client or receive its key | Pass with test-only sentinels | No actual key was used |
| Signed-out public page | **Fail for contest entry: HTTP 401** | Owner-private preview requires ChatGPT sign-in |
| Signed-out public agent manifest | **Fail for contest entry: HTTP 401; HTML sign-in response, no CORS header** | Other sites cannot anonymously fetch the network |
| Full hosted cross-origin MVP interoperability | **Not certified** | Public access is blocked; local inference uses a documented application adapter |

The public checks were normal anonymous GET requests to the page and `agent-manifest.json`, without credentials. They did not bypass authentication. The Site remains private; no sharing change was made as part of checking it.

## Remaining entry requirements

The official rules require a publicly accessible working website and agent-network JSON, a project description, one or more screenshots, and a publicly visible YouTube demonstration under two minutes with the entrant explaining the project. Registration and agreement to the rules are also required.

1. Publish the reviewed prototype to a public audience, then check anonymous artifact access and CORS and complete the hosted interoperability review. Changing access is separate from approving a sign-in check.
2. Capture final submission screenshots and record the entrant's own explanation, using the prepared script in `SUBMISSION.md`.
3. Register and submit the final materials through the entrant's Devpost account.

Do not claim that this private preview is a submitted or fully conforming competition entry. No deadline reminder or scheduled task has been created.

Source: https://cognizant-agenticweb.devpost.com/rules
Specification: https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
