from __future__ import annotations

import re

SPAM_PATTERNS = [
    (r"(buy now|free money|click here|limited time offer)", re.IGNORECASE),
    (r"(http[s]?://\S+\s*){4,}", re.IGNORECASE),
    (r"\b[A-Z!]{8,}\b", 0),
]


def process_input(raw_text: str, input_type: str = "text") -> str:
    del input_type
    text = re.sub(r"<[^>]+>", " ", raw_text)
    text = re.sub(r"\s+", " ", text).strip()
    for pattern, flags in SPAM_PATTERNS:
        text = re.sub(pattern, " ", text, flags=flags)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:3000]
