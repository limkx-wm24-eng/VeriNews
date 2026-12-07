from typing import Protocol

from ..config import NLI_MODEL_ID
from ..schemas import Claim, ComponentStatus, EvidencePassage, NLIScores


class NLIModel(Protocol):
    """Evidence is the premise; the claim is the hypothesis. No Fin-Fact fine-tuning."""

    async def assess(self, claim: Claim, passage: EvidencePassage) -> NLIScores: ...


def nli_status() -> ComponentStatus:
    return ComponentStatus(
        component="nli", status="unavailable",
        message=f"Stage 5 will load {NLI_MODEL_ID}; no NLI model is loaded.",
    )
