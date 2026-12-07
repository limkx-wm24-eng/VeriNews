from typing import Protocol

from pydantic import BaseModel

from ..schemas import Claim, ComponentStatus


class SourceDocument(BaseModel):
    """Internal source snapshot boundary; snippets are not document evidence."""

    document_id: str
    text: str
    original_url: str
    title: str | None
    publisher: str | None
    publication_date: str | None
    retrieval_date: str


class SourceDiscovery(Protocol):
    async def discover(self, claim: Claim) -> list[SourceDocument]: ...


def discovery_status() -> ComponentStatus:
    return ComponentStatus(
        component="discovery", status="unavailable",
        message="Live source discovery requires the Stage 4 Tavily integration.",
    )
