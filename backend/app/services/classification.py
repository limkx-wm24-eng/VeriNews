from typing import Protocol

from ..schemas import Claim, ComponentStatus, ContentResult, ContentUnavailable


class ContentClassifier(Protocol):
    async def classify(self, claim: Claim) -> ContentResult: ...


class UnavailableContentClassifier:
    async def classify(self, claim: Claim) -> ContentUnavailable:
        return ContentUnavailable(
            reason_code="svm_not_implemented",
            explanation="TF-IDF + SVM is not implemented and no trained Fin-Fact model is loaded.",
        )


def classification_status() -> ComponentStatus:
    return ComponentStatus(
        component="classification", status="unavailable",
        message="TF-IDF + SVM requires Stage 3 training and a validated model artifact.",
    )
