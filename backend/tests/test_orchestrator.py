import asyncio

import pytest

from app.schemas import Claim, ContentCompleted, EvidenceCompleted, VerificationRequest
from app.services.orchestrator import VerificationService

# Controlled fixtures test orchestration only. They are never installed in the live application.
TEXT = "Acme reported revenue."


class FixtureExtractor:
    async def extract(self, original_text):
        return [Claim(claim_id="test-1", claim_text=TEXT, original_text_span=TEXT, start_offset=0, end_offset=len(TEXT))]


class FixtureClassifier:
    async def classify(self, claim):
        return ContentCompleted(verdict="FALSE", explanation="Test fixture only")


class FixtureVerifier:
    async def verify(self, claim):
        return EvidenceCompleted(verdict="Unable to Verify", reason_code="insufficient_evidence", explanation="No eligible passages in this test fixture")


class BrokenTechnique:
    async def classify(self, claim):
        raise RuntimeError("credential-private")

    async def verify(self, claim):
        raise RuntimeError("credential-private")


@pytest.mark.parametrize("failed", ["content", "evidence"])
def test_preserves_other_technique_when_one_fails(failed):
    service = VerificationService(
        extractor=FixtureExtractor(),
        classifier=BrokenTechnique() if failed == "content" else FixtureClassifier(),
        verifier=BrokenTechnique() if failed == "evidence" else FixtureVerifier(),
    )
    result = asyncio.run(service.verify(VerificationRequest(text=TEXT)))
    assert result.status == "partial"
    item = result.claims[0]
    if failed == "content":
        assert item.content_based.status == "unavailable"
        assert item.content_based.verdict is None
        assert item.evidence_based.verdict == "Unable to Verify"
    else:
        assert item.content_based.verdict == "FALSE"
        assert item.evidence_based.status == "unavailable"
        assert item.evidence_based.verdict is None
    assert "credential-private" not in result.model_dump_json()


def test_does_not_merge_independent_outcomes():
    service = VerificationService(FixtureExtractor(), FixtureClassifier(), FixtureVerifier())
    response = asyncio.run(service.verify(VerificationRequest(text=TEXT)))
    assert response.status == "completed"
    assert response.claims[0].content_based.verdict == "FALSE"
    assert response.claims[0].evidence_based.verdict == "Unable to Verify"
    assert "overall_verdict" not in response.model_dump()


def test_successful_empty_extraction_differs_from_unavailability():
    class EmptyExtractor:
        async def extract(self, original_text):
            return []
    response = asyncio.run(VerificationService(extractor=EmptyExtractor()).verify(VerificationRequest(text=TEXT)))
    assert response.status == "completed"
    assert response.extraction.status == "completed"
    assert response.claims == []


def test_extraction_failure_is_sanitized():
    class BrokenExtractor:
        async def extract(self, original_text):
            raise RuntimeError("private-key-secret")
    response = asyncio.run(VerificationService(extractor=BrokenExtractor()).verify(VerificationRequest(text=TEXT)))
    assert response.status == "unavailable"
    assert response.claims == []
    assert "private-key-secret" not in response.model_dump_json()
