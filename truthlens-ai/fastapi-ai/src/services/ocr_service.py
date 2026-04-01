from __future__ import annotations

import io
import logging
import re

import pytesseract
from PIL import Image, ImageFilter

LOGGER = logging.getLogger(__name__)


async def extract_text_from_image(image_bytes: bytes) -> dict:
    try:
        image = Image.open(io.BytesIO(image_bytes))
        if getattr(image, "is_animated", False):
            image.seek(0)

        if image.mode in {"RGBA", "P", "LA"}:
            image = image.convert("RGB")

        image = image.convert("L")
        image = image.filter(ImageFilter.SHARPEN)

        if image.width < 800:
            scale = 800 / image.width
            image = image.resize((800, int(image.height * scale)))

        extracted_text = pytesseract.image_to_string(image, lang="eng")
        cleaned_text = _clean_ocr_text(extracted_text)

        if len(cleaned_text) < 20:
            raise ValueError("Could not extract readable text from image. Try a clearer screenshot.")

        return {
            "text": cleaned_text,
            "success": True,
            "char_count": len(cleaned_text),
            "error": None,
        }
    except Exception as exc:  # noqa: BLE001
        LOGGER.warning("Image OCR failed: %s", exc)
        return {
            "text": "",
            "success": False,
            "char_count": 0,
            "error": str(exc),
        }


def _clean_ocr_text(text: str) -> str:
    lines = []
    for raw_line in text.strip().splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if re.fullmatch(r"[\W_]+", line):
            continue
        lines.append(line)
    cleaned = "\n".join(lines)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()
