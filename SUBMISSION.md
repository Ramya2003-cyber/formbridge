# FormBridge: application readiness without API bills

Target: Open Agentic Web Challenge, https://cognizant-agenticweb.devpost.com/

## Submission draft

FormBridge helps applicants turn a confusing list of requirements into a private, source-linked preparation checklist. It compares requirement lines with document names, highlights possible gaps and leaves ambiguous conditions for human review. Every finding retains the requirement's exact quotation and line ID.

The two-agent network separates a readiness guide from an evidence auditor. Both use registered read-only actions to inspect real page state. Optional model inference runs on the visitor's computer through WebLLM, with no paid inference API, account or billing setup. The deterministic checklist remains available when the device cannot run the model.

Our focus is a bounded, useful workflow for people who cannot afford API usage. A listed filename is never represented as a valid document, and FormBridge cannot submit applications or decide eligibility. The included fellowship is synthetic test data, clearly labelled in the UI.

Built with HTML, CSS, JavaScript, the Cognizant agentic-web browser runtime, WebLLM and an open Qwen model. No build dependencies or backend are required for the static app.

## Human narration script (under two minutes)

“This is FormBridge. Applying for an opportunity often means checking a long list of requirements and wondering what is missing. Our goal is to make that preparation private and affordable.

Here is a fictional fellowship. On the left are the published requirement lines and the document names I have. I choose Check readiness. The result separates names that match, names we did not find, and conditions a person must review.

For example, we did not find a recommendation letter. I can see the exact requirement and its source line. A listed identity document is only a filename match: the app does not claim it has checked the document or that I qualify.

I can download this checklist. Nothing is submitted to an organiser.

[Only demonstrate this section after real local inference is verified.] The optional AI runs on this device. A readiness guide delegates to an evidence auditor, and the trace shows their read-only tools. There is no paid model API or cloud fallback.

We want people to get a clear next step without paying for every AI interaction or uploading their application documents.”

## Before entering

- Verify actual neural inference and the two-agent tool loop on a compatible browser; record observed results.
- Verify final network behavior against the competition's required specification version; generated-file validation alone is not full conformance.
- Make the final application publicly accessible with appropriate CORS headers, and provide the public source repository as appropriate. Private preview hosting is not a public submission.
- Capture screenshots of the real application and a working demo under two minutes.
- The entrant must register, review/accept contest rules, provide entrant details and explain the project in their own voice as required. The assistant cannot truthfully stand in for the entrant.
- Do not claim measured impact, user adoption, a completed AI demo or full interoperability until verified.
