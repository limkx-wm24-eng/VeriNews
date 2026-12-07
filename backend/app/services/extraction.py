from typing import Protocol

from ..schemas import Claim, ComponentStatus


class ServiceUnavailable(Exception):
    """A controlled component failure, never a factual outcome."""


class ClaimExtractor(Protocol):
    async def extract(self, original_text: str) -> list[Claim]: ...


class UnavailableClaimExtractor:
    async def extract(self, original_text: str) -> list[Claim]:
        raise ServiceUnavailable("LLM claim extraction is not implemented in Stage 1. No claims were extracted.")


def extraction_status() -> ComponentStatus:
    return ComponentStatus(
        component="extraction", status="unavailable",
        message="LLM claim extraction will be connected in Stage 2.",
    )
