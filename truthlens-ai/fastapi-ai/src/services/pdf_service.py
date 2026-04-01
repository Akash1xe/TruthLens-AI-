from __future__ import annotations

import logging
import re

import fitz

LOGGER = logging.getLogger(__name__)


async def extract_text_from_pdf(pdf_bytes: bytes) -> dict:
    try:
        document = fitz.open(stream=pdf_bytes, filetype="pdf")
        if document.page_count > 50:
            raise ValueError("PDF too long. Maximum 50 pages.")

        texts: list[str] = []
        for page in document:
            page_text = page.get_text("text")
            if page_text.strip():
                texts.append(page_text.strip())

        combined = "\n\n---\n\n".join(texts)
        cleaned_text = _clean_pdf_text(combined)

        if len(cleaned_text) < 100:
            raise ValueError(
                "Could not extract text from this PDF. It may be a scanned image PDF. "
                "Try taking a screenshot and using Image input instead."
            )

        return {
            "text": cleaned_text[:4000],
            "page_count": document.page_count,
            "success": True,
            "error": None,
        }
    except Exception as exc:  # noqa: BLE001
        LOGGER.warning("PDF extraction failed: %s", exc)
        return {
            "text": "",
            "page_count": 0,
            "success": False,
            "error": str(exc),
        }


def _clean_pdf_text(text: str) -> str:
    lines: list[str] = []
    for raw_line in text.splitlines():
        line = re.sub(r"\s+", " ", raw_line).strip()
        if not line or re.fullmatch(r"\d+", line):
            continue
        if line != "---" and len(line) < 15:
            continue
        lines.append(line)
    return "\n".join(lines).strip()
