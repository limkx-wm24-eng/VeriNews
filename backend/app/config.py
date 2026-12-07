"""Configuration is read on startup; credentials never enter public schemas."""

import os
from dataclasses import dataclass

MAX_TEXT_LENGTH = 20_000
MAX_BODY_BYTES = 256_000
NLI_MODEL_ID = "ynie/roberta-large-snli_mnli_fever_anli_R1_R2_R3-nli"


@dataclass(frozen=True)
class Settings:
    allowed_origins: tuple[str, ...]

    @classmethod
    def from_env(cls) -> "Settings":
        origins = os.getenv(
            "VERINEWS_ALLOWED_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        )
        return cls(tuple(origin.strip() for origin in origins.split(",") if origin.strip()))
