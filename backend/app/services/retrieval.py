from typing import Protocol

from ..schemas import Claim, ComponentStatus, EvidencePassage
from .discovery import SourceDocument


class PassageRetriever(Protocol):
    """Stage 4: approximately 200 words, overlap 50, up to five BM25 passages."""

    def retrieve(self, claim: Claim, documents: list[SourceDocument]) -> list[EvidencePassage]: ...


def retrieval_status() -> ComponentStatus:
    return ComponentStatus(
        component="retrieval", status="unavailable",
        message="BM25 passage retrieval will be implemented in Stage 4.",
    )
