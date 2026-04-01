from __future__ import annotations

import logging
import re

from src.utils.llm_client import llm_client
from src.utils.prompt_builder import build_claim_extraction_prompt

LOGGER = logging.getLogger("truthlens.claim_extractor")


async def extract_claims(text: str, request_id: str = "unknown") -> list[str]:
    prompt = build_claim_extraction_prompt(text)
    payload = await llm_client.complete_json(prompt, schema={"type": "object"}, request_id=request_id)
    claims = payload.get("claims", [])
    if isinstance(claims, list):
        normalized = [str(claim).strip() for claim in claims if str(claim).strip()]
        if normalized:
            return normalized[:5]
    LOGGER.warning("[%s] Claim extraction failed or returned empty payload", request_id)
    fallback_claims = _extract_claims_heuristically(text)
    return fallback_claims or ["Unable to extract claims"]


def _extract_claims_heuristically(text: str) -> list[str]:
    sentences = re.split(r"(?<=[.!?])\s+", text)
    claims: list[str] = []
    for sentence in sentences:
        cleaned = sentence.strip().strip("\"' ")
        if len(cleaned) < 10:
            continue
        claims.append(cleaned)
        if len(claims) == 5:
            break
    if claims:
        return claims
    cleaned_text = text.strip()
    return [cleaned_text[:280]] if len(cleaned_text) >= 10 else []
