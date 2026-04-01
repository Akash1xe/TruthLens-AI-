from __future__ import annotations

from src.services.claim_extractor import extract_claims


class ClaimAgent:
    async def run(self, text: str, request_id: str = "unknown") -> list[str]:
        claims = await extract_claims(text, request_id=request_id)
        filtered = [claim for claim in claims if len(claim.strip()) >= 10]
        return filtered or ["Unable to extract claims"]


claim_agent = ClaimAgent()
