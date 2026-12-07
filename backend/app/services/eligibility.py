from typing import Protocol

from ..schemas import Claim
from .discovery import SourceDocument


class SourceEligibility(Protocol):
    """Later implementation must check relevance, provenance, dates and duplication."""

    def eligible_documents(self, claim: Claim, documents: list[SourceDocument]) -> list[SourceDocument]: ...
