import pytest
from pydantic import TypeAdapter, ValidationError

from app.schemas import Claim, ContentResult, EvidenceResult


@pytest.mark.parametrize("contract", [ContentResult, EvidenceResult])
def test_unavailable_contract_cannot_contain_a_factual_verdict(contract):
    with pytest.raises(ValidationError):
        TypeAdapter(contract).validate_python({
            "status": "unavailable", "verdict": "FALSE",
            "reason_code": "technical_failure", "explanation": "Unavailable",
        })


def test_content_contract_rejects_abstention_as_a_binary_prediction():
    with pytest.raises(ValidationError):
        TypeAdapter(ContentResult).validate_python({
            "status": "completed", "verdict": "Unable to Verify", "explanation": "Invalid classifier output",
        })


@pytest.mark.parametrize("start,end", [(5, 3), (0, 0), (0.5, 5), (True, 5)])
def test_claim_contract_rejects_invalid_offset_structure(start, end):
    with pytest.raises(ValidationError):
        Claim(claim_id="1", claim_text="Claim", original_text_span="Claim", start_offset=start, end_offset=end)
