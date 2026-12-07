from ..schemas import ContentUnavailable, EvidenceUnavailable


def unavailable_content() -> ContentUnavailable:
    return ContentUnavailable(
        reason_code="classification_failed",
        explanation="The content-based component could not complete processing. No prediction was assigned.",
    )


def unavailable_evidence() -> EvidenceUnavailable:
    return EvidenceUnavailable(
        reason_code="verification_failed",
        explanation="A technical problem prevented evidence-based verification. No factual verdict was assigned.",
    )
