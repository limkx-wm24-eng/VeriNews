# VeriNews

Local Stage 1 prototype for **A Comparative Study of Content-Based and Evidence-Based AI Techniques for Financial Claim Verification**.

The React interface and FastAPI backend run without API keys, datasets or model downloads. **No AI technique is implemented yet.** A valid submission returns an extraction-unavailable response, an empty claim list and explicit component states. It never produces sample verdicts or invented evidence.

## Start locally on Windows

Prerequisites: Python 3.11+ and Node.js 22.12+ (Node.js 24 LTS recommended). This stage was tested with Python 3.14.5 and Node.js 24.23.0. Later ML dependencies will need their own compatibility check. The Node requirement follows [Vite's installation guidance](https://vite.dev/guide/).

From the repository root, install dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
cd frontend
npm ci
cd ..
```

Use two terminals, both starting in the repository root:

```powershell
# Terminal 1: backend
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-backend.ps1
```

```powershell
# Terminal 2: frontend
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-frontend.ps1
```

Open **http://127.0.0.1:5173**. API documentation: **http://127.0.0.1:8000/docs**. Health: **http://127.0.0.1:8000/api/health**. Stop each process with Ctrl+C. Both servers bind to loopback; this is a local HTTP development setup.

For the current workspace, `.venv`, installed frontend dependencies and a checksum-verified portable Node.js runtime under `.tools/` have already been prepared. The frontend start script discovers that runtime automatically when Node.js is absent from PATH. These local installation artifacts are Git-ignored and are not required repository files.

No `.env` file is necessary. To customize local CORS origins, copy `.env.example` to `.env`; the backend start script loads it. Provider keys and model settings are reserved for later stages and do **not** activate functionality in Stage 1. Never put secrets in frontend environment variables.

## Try the current flow

1. Enter English financial text; an article URL is optional.
2. Select **Verify Claims**. The backend validates the request and preserves the original text exactly.
3. Results show **Claim extraction unavailable**, **Content-Based Result Unavailable** and **Verification Unavailable**. No claim is fabricated from the submitted text.
4. Select **View Evidence Details** to inspect the explicit empty state, then **Back to Results** or **Back to submission**. Input is retained in memory while the page remains open. Refreshing clears the session.

Text must contain letters, cannot be blank, and is limited to 20,000 Unicode code points. Basic validation does not establish English language or financial relevance; those checks belong to the later extraction workflow. URLs must be public HTTP(S) addresses without credentials or custom ports. **Submitted URLs are never fetched in Stage 1.** A syntactically acceptable URL does not establish source authenticity or safety.

## Layout and contracts

```text
backend/
  app/
    main.py              API routes, limits, CORS and error responses
    config.py            Runtime configuration and limits
    schemas.py           Request, claim, outcome, source and error contracts
    validation.py        Input and URL checks, original-text preservation
    services/            Independent component boundaries and orchestration
  tests/                 API and independent-failure tests
  openapi.json           Generated API contract snapshot
frontend/
  src/
    api/                 HTTP client and generated TypeScript contracts
    components/          Navigation, technique cards and status badges
    screens/             Submission, results, evidence/source details
    test/                Test-only contract fixtures and rendering tests
  e2e/                   Real backend/browser integration tests
scripts/                 Local launch and OpenAPI export helpers
docs/                    Stage scope, architecture and FR01–FR14 checklist
```

`GET /api/health` reports API health separately from extraction, SVM, discovery, BM25 and NLI availability. A healthy API does not mean AI services are operational.

`POST /api/verify` accepts `{ "text": "…", "article_url": null }`. A valid request returns HTTP 200 with an application-level `status`, extraction state, original text, claims, context-check states and processing duration. An unavailable component is a processing state, never a FALSE prediction. Invalid requests return a consistent `error` object with a code, message and field errors. Open `/docs` for full schemas and examples.

Claim contracts preserve start-inclusive/end-exclusive **Python Unicode code-point offsets**, not JavaScript UTF-16 indexes, in the original unmodified input. Future frontend slicing must use `Array.from(original_text).slice(start, end).join('')`. Production claim extraction and semantic span validation are reserved for Stage 2.

Content-based and evidence-based outcomes use separate discriminated unions. An unavailable result must have `verdict: null`. Evidence records carry original passages, source metadata, retrieval dates, optional NLI relationship scores and up to five passages. NLI scores are not probabilities of factual truth. There is no combined verdict or credibility score.

When changing the contracts, regenerate both checked-in snapshots:

```powershell
.\.venv\Scripts\python.exe scripts/export_openapi.py
cd frontend
npm run generate:api
```

The schema foundation follows [FastAPI's Pydantic request-body approach](https://fastapi.tiangolo.com/tutorial/body/) and explicit [CORS origin configuration](https://fastapi.tiangolo.com/tutorial/cors/).

## Checks

```powershell
# Repository root
.\.venv\Scripts\python.exe -m pytest -q

# Frontend directory, with Node.js on PATH
cd frontend
npm test
npm run build
npm run test:e2e
```

On Windows the browser suite uses installed Microsoft Edge. On other systems, install Chromium with `npx playwright install chromium`. `PLAYWRIGHT_CHANNEL` can override the browser channel. The checked-in E2E server launch configuration uses Windows PowerShell; on other platforms start both servers manually and update the launch commands before running that suite. Tests exercise desktop and mobile layouts and create ignored screenshots under `frontend/test-results/`.

The portable Node installation in this workspace can be added to a terminal's PATH for these frontend commands:

```powershell
# Run from the repository root
$env:Path = (Join-Path $PWD '.tools\node-v24.23.0-win-x64') + ';' + $env:Path
```

Test-only classifier and evidence fixtures verify contracts and partial failure behavior; they are never used by the runtime application and are not research results. See [Stage 1 notes](docs/stage-1.md) and the [requirements checklist](docs/requirements.md) for scope and limitations.

## Deferred work

Stage 2 will add the LLM extraction adapter, extraction-only prompt, bounded provider calls, strict original-span checks and claim validation tests. Later stages will add audited Fin-Fact preparation, trained SVM artifacts, Tavily discovery and SSRF-safe document acquisition, BM25, the specified pretrained RoBERTa checkpoint and validation-selected decision thresholds.

No Fin-Fact data or corpus was downloaded. No benchmark, evaluation metrics, accuracy claims or synthetic research findings were generated. Offline experiments and the Malaysian case study remain separate from normal verification. Do not use Stage 1 as a working financial verifier. Stage 1 ends here; continue only after the instruction **“next.”**
