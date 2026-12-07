"""Run from the repository root after changing API contracts."""

import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "backend"))

from app.main import app

(root / "backend" / "openapi.json").write_text(
    json.dumps(app.openapi(), indent=2) + "\n", encoding="utf-8",
)
