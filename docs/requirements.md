# Requirements checklist — Stage 1

Reference: supplied **Chapter 1–4.pdf**, Table 3.3 (§3.4.2), architecture (§4.2), algorithms (§4.3), process/error handling (§4.4) and UI (§4.5). “Partial” means a foundation or presentation boundary exists, not that the underlying AI function works.

| ID                      | Priority | Stage 1 status | Implemented boundary and verification                                                                                                           | Remaining work                                                                                                              |
| ----------------------- | -------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| FR01 Text input         | Must     | Partial        | Multiline text and optional URL; required/length/control-character validation; frontend/backend integration tested                              | Extraction-assisted language, financial relevance and suitability checks                                                    |
| FR02 Preprocessing      | Must     | Partial        | Original text preserved without changing dates, amounts, entities or negations; Unicode preservation tested                                     | Cleaning with a reliable original-offset mapping if text is transformed                                                     |
| FR03 LLM extraction     | Must     | Deferred       | Extraction interface and explicit unavailable state; no sentence-splitting substitute or generated claims                                       | Provider adapter, prompt, bounded calls and retries in Stage 2                                                              |
| FR04 Claim validation   | Must     | Partial        | Typed claim contract, strict integer offset structure, ordered offsets; generated frontend types                                                | Original substring matching, preserved factual context, deduplication and unsupported-claim rejection in Stage 2            |
| FR05 TF-IDF + SVM       | Must     | Deferred       | Independent classifier boundary; null unavailable verdict; partial-failure behavior tested                                                      | Audited Fin-Fact dataset, group-aware splits, fitting and model persistence in Stage 3                                      |
| FR06 Evidence retrieval | Must     | Deferred       | Discovery, eligibility and passage-retrieval interfaces; explicit availability states                                                           | Tavily, provenance/relevance/temporal checks, deduplication, segmentation and BM25 in Stage 4; separate frozen corpus later |
| FR07 RoBERTa NLI        | Must     | Deferred       | NLI boundary and entailment/contradiction/neutral schema; exact checkpoint identified                                                           | Download and load `ynie/roberta-large-snli_mnli_fever_anli_R1_R2_R3-nli`, inference in Stage 5                              |
| FR08 Decision-making    | Must     | Deferred       | Separate decision boundary and completed/unavailable evidence result contracts                                                                  | Validation-selected entailment, contradiction and margin thresholds; sufficiency and conflict rules in Stage 5              |
| FR09 Evidence display   | Must     | Partial        | Evidence screen renders passages, relationships, source URLs, publisher and dates; empty state; test-only fixture rendering tested              | Real retrieved evidence integration in Stages 4–6                                                                           |
| FR10 Explanations       | Must     | Partial        | Clear unavailable reasons, method limitations and NLI-score meaning; no generated factual explanations                                          | Evidence-grounded outcome explanations once actual verification exists                                                      |
| FR11 Metadata           | Should   | Deferred       | Optional URL contract; metadata explicitly not performed/unavailable                                                                            | Metadata acquisition and comparison in Stage 6                                                                              |
| FR12 Source consistency | Should   | Deferred       | Explicit not-checked state; original source fields reserved                                                                                     | Comparison against original publication records in Stage 6                                                                  |
| FR13 URL safety         | Could    | Deferred       | HTTP(S) input restrictions; no URL fetched; reputation marked not checked                                                                       | Optional permitted reputation service, distinct from factual outcomes                                                       |
| FR14 Errors/uncertainty | Must     | Partial        | Structured validation and technical errors, bounded request body, client timeout, no invented verdicts; independent failure preservation tested | Provider timeouts/retries and extraction/retrieval/NLI-specific failures as integrations are added                          |

Completed Stage 1 deliverables:

- [x] Inspect initially empty repository and supplied report.
- [x] Modular React/TypeScript/Vite and Python/FastAPI foundation.
- [x] Three responsive, keyboard-accessible views and intended result contracts.
- [x] Health check, input validation, original-text preservation and structured errors.
- [x] Honest unavailable component states with no secret-key requirement.
- [x] Automated API, rendering and real browser integration tests.
- [x] Local setup documentation and environment template.
- [ ] LLM extraction, model training, evidence retrieval, NLI or benchmarking — intentionally outside Stage 1.
