"""Public contracts shared with the frontend via generated OpenAPI types."""

from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .config import MAX_TEXT_LENGTH
from .validation import validate_article_url, validate_text


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid")


class VerificationRequest(Contract):
    text: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH, strict=True)
    article_url: str | None = None

    _validate_text = field_validator("text")(validate_text)
    _validate_url = field_validator("article_url")(validate_article_url)


class Claim(Contract):
    claim_id: str = Field(min_length=1)
    claim_text: str = Field(min_length=1)
    original_text_span: str = Field(min_length=1)
    start_offset: int = Field(ge=0, strict=True)
    end_offset: int = Field(gt=0, strict=True)
    claim_date: date | None = None

    @model_validator(mode="after")
    def ordered_offsets(self) -> "Claim":
        if self.end_offset <= self.start_offset:
            raise ValueError("The end offset must follow the start offset.")
        return self


class ComponentStatus(Contract):
    component: Literal["extraction", "classification", "discovery", "retrieval", "nli"]
    status: Literal["available", "unavailable"]
    message: str


class ExtractionResult(Contract):
    status: Literal["completed", "unavailable"]
    message: str


class ContentCompleted(Contract):
    status: Literal["completed"] = "completed"
    verdict: Literal["TRUE", "FALSE"]
    explanation: str
    decision_margin: float | None = Field(default=None, allow_inf_nan=False)


class ContentUnavailable(Contract):
    status: Literal["unavailable"] = "unavailable"
    verdict: None = None
    reason_code: str
    explanation: str


ContentResult = Annotated[ContentCompleted | ContentUnavailable, Field(discriminator="status")]


class NLIScores(Contract):
    entailment: float = Field(ge=0, le=1)
    contradiction: float = Field(ge=0, le=1)
    neutral: float = Field(ge=0, le=1)


class EvidencePassage(Contract):
    evidence_id: str
    passage_text: str
    source_title: str | None
    publisher: str | None
    original_url: str | None
    publication_date: date | None
    retrieval_date: datetime
    relationship: Literal["supporting", "contradicting", "inconclusive"]
    bm25_score: float | None = Field(default=None, allow_inf_nan=False)
    nli_scores: NLIScores | None = None

    _validate_url = field_validator("original_url")(validate_article_url)


class EvidenceCompleted(Contract):
    status: Literal["completed"] = "completed"
    verdict: Literal["TRUE", "FALSE", "Unable to Verify"]
    explanation: str
    reason_code: str
    passages: list[EvidencePassage] = Field(default_factory=list, max_length=5)


class EvidenceUnavailable(Contract):
    status: Literal["unavailable"] = "unavailable"
    verdict: None = None
    explanation: str
    reason_code: str
    passages: list[EvidencePassage] = Field(default_factory=list, max_length=5)


EvidenceResult = Annotated[EvidenceCompleted | EvidenceUnavailable, Field(discriminator="status")]


class ClaimResult(Contract):
    claim: Claim
    content_based: ContentResult
    evidence_based: EvidenceResult


class ContextChecks(Contract):
    status: Literal["not_performed"] = "not_performed"
    article_url: str | None
    title: str | None = None
    publisher: str | None = None
    publication_date: date | None = None
    category: str | None = None
    source_consistency: Literal["not_checked"] = "not_checked"
    url_safety: Literal["not_checked"] = "not_checked"
    message: str = "Metadata, source consistency and URL reputation checks are not implemented in Stage 1."


class VerificationResponse(Contract):
    request_id: str
    created_at: datetime
    mode: Literal["live"] = "live"
    status: Literal["completed", "partial", "unavailable"]
    original_text: str
    extraction: ExtractionResult
    claims: list[ClaimResult]
    components: list[ComponentStatus]
    context: ContextChecks
    processing_time_ms: float = Field(ge=0)


class HealthResponse(Contract):
    status: Literal["ok"] = "ok"
    stage: Literal[1] = 1
    components: list[ComponentStatus]
    max_text_length: int = MAX_TEXT_LENGTH


class ErrorDetail(Contract):
    code: str
    message: str
    fields: dict[str, str] = Field(default_factory=dict)


class ErrorResponse(Contract):
    error: ErrorDetail
