from typing import Protocol

from ..schemas import Claim, EvidencePassage, EvidenceResult, EvidenceUnavailable


class EvidenceVerifier(Protocol):
    async def verify(self, claim: Claim) -> EvidenceResult: ...


class DecisionPolicy(Protocol):
    """Stage 5 requires validation-selected entailment, contradiction and margin thresholds."""

    def decide(self, passages: list[EvidencePassage]) -> EvidenceResult: ...


class UnavailableEvidenceVerifier:
    async def verify(self, claim: Claim) -> EvidenceUnavailable:
        return EvidenceUnavailable(
            reason_code="evidence_pipeline_not_implemented",
            explanation="Evidence discovery, BM25 and RoBERTa are not implemented. No evidence search or assessment was performed.",
        )
