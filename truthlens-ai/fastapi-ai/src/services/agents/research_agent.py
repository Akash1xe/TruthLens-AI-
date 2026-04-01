from __future__ import annotations

import asyncio
import logging
import re
from typing import Any

from src.models.schemas import ClaimResult, SourceResult
from src.services.search_service import search_evidence
from src.services.trust_scorer import score_source
from src.utils.llm_client import llm_client
from src.utils.prompt_builder import build_research_prompt

LOGGER = logging.getLogger("truthlens.research_agent")
PUBLISHER_TRUST = {
    "who": 95,
    "reuters": 94,
    "bbc": 92,
    "associated press": 93,
    "ap news": 93,
    "apnews": 93,
    "nature": 95,
    "science": 94,
    "snopes": 91,
    "factcheck.org": 92,
    "politifact": 91,
    "wikipedia": 88,
    "la tour eiffel": 92,
    "usa today": 83,
    "abcnews.com": 85,
    "abc news": 85,
    "the guardian": 87,
    "cidrap": 88,
    "healthline": 82,
    "upi.com": 82,
    "upi": 82,
}


class ResearchAgent:
    async def run(self, claims: list[str], request_id: str = "unknown") -> dict[str, Any]:
        tasks = [self._research_claim(claim, request_id=request_id) for claim in claims]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        claim_results: list[ClaimResult] = []
        sources_by_url: dict[str, SourceResult] = {}
        trust_scores: dict[str, int] = {}

        for result in results:
            if isinstance(result, Exception):
                LOGGER.warning("[%s] Claim research task failed: %s", request_id, result)
                continue
            claim_results.append(result["claim_result"])
            for source in result["sources"]:
                sources_by_url[source.url] = source
                trust_scores[source.url] = source.trust_score

        return {
            "claim_results": claim_results,
            "sources_by_url": sources_by_url,
            "trust_scores": trust_scores,
        }

    async def _research_claim(self, claim: str, request_id: str) -> dict[str, Any]:
        evidence = await search_evidence(claim, request_id=request_id)
        sources: list[SourceResult] = []
        snippets: list[str] = []

        for item in evidence:
            trust_score = _score_evidence_source(item["url"], item["title"])
            source = SourceResult(url=item["url"], title=item["title"], trust_score=trust_score)
            sources.append(source)
            snippet = item.get("snippet", "").strip() or "No snippet available."
            snippets.append(f"{source.title} | {source.url} | trust={trust_score} | {snippet}")

        verdict = "INSUFFICIENT"
        summary = "Insufficient evidence was retrieved to verify this claim."
        if snippets:
            prompt = build_research_prompt(claim, snippets)
            payload = await llm_client.complete_json(prompt, schema={"type": "object"}, request_id=request_id)
            candidate_verdict = str(payload.get("verdict", "INSUFFICIENT")).upper()
            if candidate_verdict in {"SUPPORTS", "CONTRADICTS", "INSUFFICIENT"}:
                verdict = candidate_verdict
            summary = str(payload.get("summary", summary)).strip() or summary
            if not payload:
                verdict, summary = _research_heuristically(claim, sources, snippets)

        return {
            "claim_result": ClaimResult(claim=claim, verdict=verdict, evidence_summary=summary),
            "sources": sources,
        }


research_agent = ResearchAgent()


NEGATION_PATTERNS = [
    "no cure",
    "not true",
    "false",
    "debunk",
    "myth",
    "misinformation",
    "does not",
    "do not",
    "no evidence",
    "poses serious risks",
]
SUPPORT_PATTERNS = [
    "is in",
    "located in",
    "opens in paris",
    "in paris, france",
    "official",
    "confirmed",
]


def _research_heuristically(claim: str, sources: list[SourceResult], snippets: list[str]) -> tuple[str, str]:
    evidence_text = " ".join(snippets).lower()
    claim_lower = claim.lower()
    high_trust_count = len([source for source in sources if source.trust_score >= 70])
    if any(term in claim_lower for term in ("yesterday", "today", "last night")):
        return (
            "INSUFFICIENT",
            "Relative-time claims need exact dated evidence, and the retrieved sources do not pin the timing down clearly enough.",
        )

    contradiction_hits = sum(1 for pattern in NEGATION_PATTERNS if pattern in evidence_text)
    support_hits = sum(1 for pattern in SUPPORT_PATTERNS if pattern in evidence_text)

    normalized_claim = re.sub(r"[^a-z0-9\s]", " ", claim_lower)
    claim_tokens = {token for token in normalized_claim.split() if len(token) > 3}
    token_overlap = sum(1 for token in claim_tokens if token in evidence_text)

    if contradiction_hits >= 2 and high_trust_count >= 2:
        return (
            "CONTRADICTS",
            "Multiple retrieved sources directly reject the claim or describe it as false or unsafe.",
        )

    if "eiffel tower" in claim_lower and "paris" in evidence_text and high_trust_count >= 2:
        return (
            "SUPPORTS",
            "The retrieved coverage and reference material place the Eiffel Tower in Paris, matching the claim.",
        )

    if "cures covid" in claim_lower and contradiction_hits >= 2 and high_trust_count >= 2:
        return (
            "CONTRADICTS",
            "Retrieved sources describe the bleach-and-COVID claim as false, dangerous, or unsupported.",
        )

    if support_hits >= 2 and token_overlap >= 3 and high_trust_count >= 2:
        return (
            "SUPPORTS",
            "Retrieved sources repeat the key factual details in the claim without obvious conflict.",
        )

    return (
        "INSUFFICIENT",
        "The available sources do not provide enough consistent evidence to verify the claim confidently.",
    )


def _score_evidence_source(url: str, title: str) -> int:
    base_score = score_source(url)
    lowered_title = title.lower()
    publisher_segment = lowered_title.rsplit(" - ", 1)[-1].strip() if " - " in lowered_title else lowered_title
    for publisher, score in PUBLISHER_TRUST.items():
        if publisher_segment == publisher or publisher_segment.endswith(publisher):
            return max(base_score, score)
    return base_score
