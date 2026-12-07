import asyncio
import logging
from datetime import datetime, timezone
from time import perf_counter
from uuid import uuid4

from ..schemas import (
    ClaimResult, ContextChecks, ExtractionResult, VerificationRequest, VerificationResponse,
)
from .classification import ContentClassifier, UnavailableContentClassifier, classification_status
from .decision import EvidenceVerifier, UnavailableEvidenceVerifier
from .discovery import discovery_status
from .explanations import unavailable_content, unavailable_evidence
from .extraction import ClaimExtractor, ServiceUnavailable, UnavailableClaimExtractor, extraction_status
from .nli import nli_status
from .retrieval import retrieval_status

logger = logging.getLogger(__name__)


def component_statuses():
    return [extraction_status(), classification_status(), discovery_status(), retrieval_status(), nli_status()]


class VerificationService:
    def __init__(
        self, extractor: ClaimExtractor | None = None,
        classifier: ContentClassifier | None = None, verifier: EvidenceVerifier | None = None,
    ):
        self.extractor = extractor or UnavailableClaimExtractor()
        self.classifier = classifier or UnavailableContentClassifier()
        self.verifier = verifier or UnavailableEvidenceVerifier()

    async def verify(self, request: VerificationRequest) -> VerificationResponse:
        started = perf_counter()
        results = []
        try:
            claims = await self.extractor.extract(request.text)
        except ServiceUnavailable:
            extraction = ExtractionResult(
                status="unavailable",
                message="LLM claim extraction is unavailable in Stage 1. No claims were extracted and neither verification technique ran.",
            )
        except Exception:
            logger.warning("Claim extraction failed; no input or provider exception logged.")
            extraction = ExtractionResult(
                status="unavailable", message="Claim extraction could not complete. No factual verdicts were assigned.",
            )
        else:
            extraction = ExtractionResult(
                status="completed",
                message="Claim extraction completed." if claims else "No verifiable factual claims were identified.",
            )
            for claim in claims:
                # A failed independent technique must not discard the other result.
                content, evidence = await asyncio.gather(
                    self.classifier.classify(claim), self.verifier.verify(claim), return_exceptions=True,
                )
                if isinstance(content, BaseException):
                    logger.warning("Content-based component failed; preserving the independent result.")
                    content = unavailable_content()
                if isinstance(evidence, BaseException):
                    logger.warning("Evidence-based component failed; preserving the independent result.")
                    evidence = unavailable_evidence()
                results.append(ClaimResult(claim=claim, content_based=content, evidence_based=evidence))

        completed = sum(
            result.status == "completed"
            for item in results for result in (item.content_based, item.evidence_based)
        )
        status = "unavailable" if extraction.status == "unavailable" else (
            "completed" if completed == len(results) * 2 else "partial" if completed else "unavailable"
        )
        return VerificationResponse(
            request_id=str(uuid4()), created_at=datetime.now(timezone.utc), status=status,
            original_text=request.text, extraction=extraction, claims=results,
            components=component_statuses(), context=ContextChecks(article_url=request.article_url),
            processing_time_ms=round((perf_counter() - started) * 1000, 3),
        )
