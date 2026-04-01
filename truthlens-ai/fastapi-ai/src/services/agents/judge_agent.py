from __future__ import annotations

import logging
from typing import Any

from src.models.schemas import AnalysisResult, ClaimResult, SourceResult
from src.utils.llm_client import llm_client
from src.utils.prompt_builder import build_judge_prompt

LOGGER = logging.getLogger("truthlens.judge_agent")


class JudgeAgent:
    async def run(self, research: dict[str, Any], request_id: str = "unknown", ml_hint: dict | None = None) -> AnalysisResult:
        claim_results: list[ClaimResult] = research.get("claim_results", [])
        sources_by_url: dict[str, SourceResult] = research.get("sources_by_url", {})
        trust_scores: dict[str, int] = research.get("trust_scores", {})

        claims_payload = [
            {
                "claim": item.claim,
                "verdict": item.verdict,
                "evidence_summary": item.evidence_summary,
            }
            for item in claim_results
        ]
        payload = await llm_client.complete_json(
            build_judge_prompt(claims_payload, trust_scores, ml_hint=ml_hint),
            schema={"type": "object"},
            request_id=request_id,
        )
        if not payload:
            return _judge_heuristically(claim_results, sources_by_url, request_id, ml_hint)

        verdict = str(payload.get("verdict", "UNVERIFIED")).upper()
        if verdict not in {"TRUE", "FALSE", "UNVERIFIED"}:
            verdict = "UNVERIFIED"

        confidence = payload.get("confidence", 0)
        if not isinstance(confidence, int):
            try:
                confidence = int(confidence)
            except Exception:  # noqa: BLE001
                confidence = 0
        confidence = max(0, min(100, confidence))

        explanation = str(payload.get("explanation", "")).strip()
        if not explanation:
            explanation = "Unable to verify with confidence because the available evidence was limited or conflicting."

        key_source_urls = payload.get("key_source_urls", [])
        selected_sources = [
            sources_by_url[url]
            for url in key_source_urls
            if isinstance(url, str) and url in sources_by_url
        ]
        if not selected_sources:
            selected_sources = sorted(sources_by_url.values(), key=lambda item: item.trust_score, reverse=True)[:3]

        return AnalysisResult(
            request_id=request_id,
            verdict=verdict,
            confidence=confidence,
            claims=[result.claim for result in claim_results],
            explanation=explanation,
            sources=selected_sources,
            processing_time_ms=0,
        )


judge_agent = JudgeAgent()


def _judge_heuristically(
    claim_results: list[ClaimResult],
    sources_by_url: dict[str, SourceResult],
    request_id: str,
    ml_hint: dict | None = None,
) -> AnalysisResult:
    supporting = [item for item in claim_results if item.verdict == "SUPPORTS"]
    contradicting = [item for item in claim_results if item.verdict == "CONTRADICTS"]
    top_sources = sorted(sources_by_url.values(), key=lambda item: item.trust_score, reverse=True)[:4]
    trusted_sources = [source for source in top_sources if source.trust_score > 70]

    if contradicting and len(trusted_sources) >= 2:
        verdict = "FALSE"
        confidence = min(95, 82 + len(trusted_sources) * 3)
        explanation = "Trusted sources contradict the main claim, and the retrieved evidence points away from it rather than supporting it."
    elif supporting and not contradicting and len(trusted_sources) >= 2:
        verdict = "TRUE"
        confidence = min(96, 84 + len(trusted_sources) * 3)
        explanation = "Multiple trusted sources support the main factual claim, and the available evidence is broadly consistent."
    else:
        verdict = "UNVERIFIED"
        confidence = 32 if top_sources else 0
        explanation = "The available evidence is limited, conflicting, or too thin to verify the claim confidently."

    if verdict == "UNVERIFIED" and isinstance(ml_hint, dict):
        combined = ml_hint.get("combined_verdict")
        prior_confidence = int(ml_hint.get("combined_confidence_pct", 0))
        if combined == "FAKE" and prior_confidence >= 70:
            verdict = "FALSE"
            confidence = min(75, prior_confidence)
            explanation = "Evidence was limited, but both ML models leaned toward fake-news patterns strongly enough to treat the claim as likely false."
        elif combined in {"REAL", "TRUE"} and prior_confidence >= 70:
            verdict = "TRUE"
            confidence = min(75, prior_confidence)
            explanation = "Evidence was limited, but both ML models leaned toward legitimate-news patterns strongly enough to treat the claim as likely true."

    return AnalysisResult(
        request_id=request_id,
        verdict=verdict,
        confidence=confidence,
        claims=[result.claim for result in claim_results],
        explanation=explanation,
        sources=top_sources,
        processing_time_ms=0,
    )
