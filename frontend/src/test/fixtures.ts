import type { ClaimResult, VerificationResponse } from "../api/types";

// Test-only contract fixtures. No demo responses are bundled into the application.
export const unavailableResponse: VerificationResponse = {
  request_id: "test-reference",
  created_at: "2026-01-01T00:00:00Z",
  mode: "live",
  status: "unavailable",
  original_text: "A test-only financial statement.",
  extraction: {
    status: "unavailable",
    message:
      "LLM claim extraction is unavailable in Stage 1. No claims were extracted.",
  },
  claims: [],
  components: [
    {
      component: "classification",
      status: "unavailable",
      message: "No trained SVM model is loaded.",
    },
  ],
  context: {
    status: "not_performed",
    article_url: null,
    title: null,
    publisher: null,
    publication_date: null,
    category: null,
    source_consistency: "not_checked",
    url_safety: "not_checked",
    message: "Context checks were not performed.",
  },
  processing_time_ms: 1.5,
};

export const claimResult: ClaimResult = {
  claim: {
    claim_id: "test-1",
    claim_text: "A test-only financial statement.",
    original_text_span: "A test-only financial statement.",
    start_offset: 0,
    end_offset: 32,
    claim_date: null,
  },
  content_based: {
    status: "completed",
    verdict: "FALSE",
    explanation: "Controlled classifier fixture.",
    decision_margin: -0.4,
  },
  evidence_based: {
    status: "unavailable",
    verdict: null,
    reason_code: "test_failure",
    explanation: "Controlled technical failure fixture.",
    passages: [],
  },
};
