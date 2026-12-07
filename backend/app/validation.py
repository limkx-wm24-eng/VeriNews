"""Input-only checks. Stage 1 never fetches a supplied URL."""

import ipaddress
import re
from urllib.parse import urlsplit


def validate_article_url(value: str | None) -> str | None:
    if value is None or value == "":
        return None
    if len(value) > 2048 or re.search(r"[\s\\\x00-\x1f\x7f]", value):
        raise ValueError("Enter a valid public HTTP or HTTPS article URL.")
    try:
        parts = urlsplit(value)
        hostname = (parts.hostname or "").rstrip(".").lower()
        port = parts.port
        if parts.scheme not in ("http", "https") or not hostname:
            raise ValueError
        if parts.username is not None or parts.password is not None or port not in (None, 80, 443):
            raise ValueError
        try:
            address = ipaddress.ip_address(hostname)
        except ValueError:
            labels = hostname.encode("idna").decode("ascii").split(".")
            if len(labels) < 2 or any(
                not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
                for label in labels
            ):
                raise ValueError
            if hostname.endswith((".localhost", ".local", ".internal", ".test", ".invalid")):
                raise ValueError
            # Reject alternative numeric forms commonly interpreted as loopback IPs.
            if labels[-1].isdigit() or any(label.startswith("0x") for label in labels):
                raise ValueError
        else:
            if not address.is_global:
                raise ValueError
    except (ValueError, UnicodeError):
        raise ValueError("Use a public HTTP or HTTPS URL without credentials or a custom port.") from None
    return value


def validate_text(value: str) -> str:
    if not value.strip():
        raise ValueError("Enter English-language financial text to verify.")
    if not any(character.isalpha() for character in value):
        raise ValueError("Include a financial statement, not only numbers or punctuation.")
    if any(ord(character) < 32 and character not in "\t\r\n" for character in value):
        raise ValueError("Remove unsupported control characters from the text.")
    # Preserve the exact original string, including whitespace and Unicode offsets.
    # Language and financial relevance need the later extraction service, not an ASCII heuristic.
    return value
