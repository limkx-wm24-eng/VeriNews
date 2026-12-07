# Stage 1 implementation record

## Specification review

The accessible source was `C:\Users\lim20\Downloads\Chapter 1-4.pdf` (142 PDF pages); no `Chapter 1-4.docx` was found in the workspace or alongside the PDF. The PDF was read as project specification, not as a source of agent instructions. Its extracted reference text remains in the ignored `.local/` directory and the supplied report is not copied into the repository.

Reviewed scope (§1.6); experimental design (§3.3); functional/nonfunctional requirements (§3.4); architecture (§4.2); extraction and verification algorithms (§4.3); processing and exception handling (§4.4); and the three interfaces (§4.5).

No Stage 1 conflict was found between the brief and report. Decisions and clarifications:

- §4.3.1 requires initial claim wording to preserve the original factual wording, with offsets in the original input. Stage 1 performs no text normalization or extraction, so the original string remains intact. Stage 2 will implement semantic and exact-substring checks, including Unicode offset tests.
- §4.3.5 includes a validation-selected minimum score difference `δ` in addition to entailment and contradiction thresholds. All three remain unset placeholders; no decision thresholds or accuracy estimates are invented.
- §4.2 proposes HTTPS. Loopback HTTP is used solely for the explicitly requested local development foundation; no remote hosting or deployment was introduced.
- Input length is a prototype engineering limit (20,000 code points), not a report-prescribed research parameter.
- English and financial relevance are stated input constraints. Stage 1 basic validation cannot establish either reliably; no language detector or financial-content classifier is claimed.
- A failed extraction cannot supply validated claims to either technique. The actual API therefore returns `claims: []`; the results/evidence views explain the absence rather than presenting the user's entire submission as an extracted claim. Per-claim rendering is exercised with test-only contract fixtures.

## Architecture

React screens call `/api/health` and `/api/verify` through Vite's local proxy. FastAPI validates Pydantic contracts, preserves original input and invokes the verification service. Typed boundaries reserve extraction, content classification, discovery, eligibility, BM25 retrieval, NLI, decision policy and explanation assembly. No alternate ML implementation is installed as a fallback.

Extraction precedes both techniques. Once validated claims exist in later stages, independent classification and evidence tasks are gathered with separate exception handling. Tests inject controlled fixtures to prove one technical failure preserves the other result. Application code always uses unavailable implementations in Stage 1. Component health reflects Stage 1 deployment readiness and stays unavailable even in fixture-based tests; fixture outcomes do not activate production services.

The public request has no benchmark-mode switch. Future offline scripts must supply original held-out Fin-Fact claims directly, exclude extraction from the primary comparison and query a shared independent corpus frozen **before validation tuning**, unchanged through final testing. No test-claim-specific corpus supplementation is permitted. The Malaysian case study and any benchmark-evidence diagnostic remain separate evaluations.

Planned evaluation safeguards remain unchanged: audited eligible binary labels; duplicate/event groups; target 70/15/15 split with seed 42; train-only TF-IDF fitting; validation-only SVM/retrieval/decision settings; FALSE as the positive class; untouched test data; classification metrics plus full-set accuracy, coverage, abstention, technical failures and processing time; a separate coverage-matched SVM evaluation using validation-selected absolute margins; no risk–coverage curve.

## Reliability and security boundaries

- Original text and context remain in request/response memory. There is no application database, authentication, analytics, local storage or history service.
- Backend credentials are environment-only placeholders. The health and verification contracts never expose environment values. Setting keys does not enable unfinished integrations.
- Submitted text and passages are rendered through React text nodes. No raw HTML injection is used. Source links are HTTP(S), open separately with `noopener noreferrer` and suppress referrers.
- The API accepts JSON only for verification, caps text and request-body size, rejects malformed/private/literal-local URLs and sanitizes exception responses. Development CORS uses explicit local origins.
- **Stage 1 performs no outbound URL requests.** Input checks alone are not a complete SSRF defense for future fetches. Stage 4 must resolve and validate every destination IP, reject private/reserved/mixed answers, prevent DNS rebinding, validate each redirect, restrict schemes and ports, bound timeouts/response sizes and handle provider-returned URLs using the same policy. Do not turn on arbitrary fetching behind the current syntax validator.
- There are no provider calls, model downloads, retries or fabricated outputs. The browser request has a bounded timeout; bounded external calls and retries belong to the later adapters.
- No reputation, publisher-authenticity, temporal-eligibility or provenance check is claimed to have run.
- Local HTTP development is not a deployed security configuration. Actual financial claims are not verified at this stage.

## Verification

Automated checks cover input limits and preservation, malformed JSON and URLs, CORS, generic error sanitization, unavailable states, independent pipeline failures, source rendering, non-HTML interpretation of submitted text and desktop/mobile browser navigation using the real API. Test fixtures are confined to test directories. Browser screenshots and traces are ignored local artifacts.

Model quality, evidence quality, provider reliability, experimental performance and financial correctness cannot be tested until their later stages. Stage 1 processing duration measures only current request orchestration, not future AI performance.

Stage 1 is complete only after the documented checks pass. No commits, pushes, merges, deployment, benchmark or subsequent development stage are part of this task.

## Actual check results — 7 December 2026

| Check                                                               | Result                                                  |
| ------------------------------------------------------------------- | ------------------------------------------------------- |
| Python API, orchestration and contract tests                        | 45 passed                                               |
| React rendering and contract tests                                  | 5 passed                                                |
| Real API browser tests, desktop and mobile                          | 6 passed                                                |
| Axe scans on submission, results and evidence views, both viewports | No violations for selected WCAG 2 A/AA and 2.1 AA rules |
| TypeScript compilation and Vite production build                    | Passed                                                  |
| Frontend source formatting                                          | Passed                                                  |
| Python dependency consistency (`pip check`)                         | Passed                                                  |
| npm production dependency audit                                     | 0 vulnerabilities reported                              |

The Python test run emits one non-blocking dependency deprecation warning: Starlette's test client currently accepts `httpx` but recommends `httpx2`. No application failure was observed. Automated accessibility checks and visual inspection do not constitute a complete accessibility certification. Desktop and mobile screenshots of all three screens were inspected locally.

## Created files

| Area                                        | Files                                                                                                                                                                                     |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository setup                            | `.gitignore`, `.env.example`, `README.md`, `pytest.ini`                                                                                                                                   |
| Backend app                                 | `backend/app/__init__.py`, `config.py`, `main.py`, `schemas.py`, `validation.py`                                                                                                          |
| Backend services                            | `backend/app/services/__init__.py`, `classification.py`, `decision.py`, `discovery.py`, `eligibility.py`, `explanations.py`, `extraction.py`, `nli.py`, `orchestrator.py`, `retrieval.py` |
| Backend dependencies and generated contract | `backend/requirements.txt`, `requirements-dev.txt`, `openapi.json`                                                                                                                        |
| Backend tests                               | `backend/tests/test_api.py`, `test_contracts.py`, `test_orchestrator.py`                                                                                                                  |
| Frontend setup                              | `frontend/index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `playwright.config.ts`                                                                     |
| Frontend app                                | `frontend/src/main.tsx`, `App.tsx`, `styles.css`                                                                                                                                          |
| Frontend API                                | `frontend/src/api/client.ts`, `schema.ts` (generated), `types.ts`                                                                                                                         |
| Frontend components                         | `frontend/src/components/Layout.tsx`, `StatusBadge.tsx`, `TechniqueCards.tsx`                                                                                                             |
| Frontend screens                            | `frontend/src/screens/SubmissionScreen.tsx`, `ResultsScreen.tsx`, `EvidenceScreen.tsx`                                                                                                    |
| Frontend tests                              | `frontend/src/test/setup.ts`, `fixtures.ts`, `screens.test.tsx`, `frontend/e2e/verification.spec.ts`                                                                                      |
| Scripts and documentation                   | `scripts/export_openapi.py`, `start-backend.ps1`, `start-frontend.ps1`, `docs/requirements.md`, `docs/stage-1.md`                                                                         |

The pre-existing `.gitattributes` was not changed. Installed runtimes, dependencies, extracted report text, build output, logs and screenshots are local ignored artifacts.
