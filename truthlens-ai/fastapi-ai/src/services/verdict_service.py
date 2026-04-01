from __future__ import annotations

import asyncio
import logging
import time

from src.models.schemas import AnalysisResult, SourceResult
from src.services.agents.claim_agent import ClaimAgent
from src.services.agents.judge_agent import JudgeAgent
from src.services.agents.research_agent import ResearchAgent
from src.services.hf_classifier_service import hf_fake_news_classifier
from src.services.input_processor import process_input
from src.services.local_ml_service import local_ml

logger = logging.getLogger(__name__)

ML_FAST_PATH_THRESHOLD = 0.88
_ML_TO_VERDICT = {"FAKE": "FALSE", "REAL": "TRUE", "TRUE": "TRUE"}
_OBVIOUS_FAKE_TERMS = {"bleach", "microchip", "microchips", "5g", "hoax", "secretly", "cures all", "tracking"}


async def run_pipeline(text: str, request_id: str, input_type: str = "text") -> AnalysisResult:
    t0 = time.time()
    cleaned = process_input(text, input_type)

    hf_task = _run_huggingface_model(cleaned, request_id)
    local_task = asyncio.get_event_loop().run_in_executor(None, local_ml.predict, cleaned)

    hf_result, local_result = await asyncio.gather(hf_task, local_task, return_exceptions=True)

    if isinstance(hf_result, Exception):
        logger.warning("HF model failed: %s", hf_result)
        hf_result = {"ml_verdict": None, "ml_confidence": 0.0, "available": False}
    if isinstance(local_result, Exception):
        logger.warning("Local ML failed: %s", local_result)
        local_result = {"ml_verdict": None, "ml_confidence": 0.0, "available": False}

    ml_signal = _combine_ml_signals(hf_result, local_result)

    if ml_signal["fast_path_eligible"]:
        verdict_label = _ML_TO_VERDICT.get(ml_signal["combined_verdict"], "UNVERIFIED")
        is_fake = verdict_label == "FALSE"
        return AnalysisResult(
            request_id=request_id,
            verdict=verdict_label,
            confidence=ml_signal["combined_confidence_pct"],
            claims=[],
            explanation=(
                f"Our ML analysis classified this as "
                f"{'likely fake' if is_fake else 'likely real'} news "
                f"with {ml_signal['combined_confidence_pct']}% confidence "
                f"based on linguistic pattern analysis."
            ),
            sources=[],
            input_type=input_type,
            normalized_text=cleaned,
            processing_time_ms=int((time.time() - t0) * 1000),
            ml_signal=ml_signal,
        )

    try:
        claim_agent = ClaimAgent()
        research_agent = ResearchAgent()
        judge_agent = JudgeAgent()

        claims = await claim_agent.run(cleaned, request_id=request_id)
        research = await research_agent.run(claims, request_id=request_id)
        result = await judge_agent.run(research, request_id=request_id, ml_hint=ml_signal)
    except Exception as e:  # noqa: BLE001
        logger.error("Groq agent pipeline failed: %s", e)
        verdict_label = _ML_TO_VERDICT.get(ml_signal.get("combined_verdict", ""), "UNVERIFIED")
        result = AnalysisResult(
            request_id=request_id,
            verdict=verdict_label,
            confidence=min(50, ml_signal.get("combined_confidence_pct", 40)),
            claims=[],
            explanation="Analysis partially completed. LLM verification unavailable - result based on ML pattern analysis only.",
            sources=[],
            input_type=input_type,
            normalized_text=cleaned,
            processing_time_ms=0,
            ml_signal=ml_signal,
        )

    result.request_id = request_id
    result.input_type = input_type
    result.normalized_text = cleaned
    result.ml_signal = ml_signal
    result.processing_time_ms = int((time.time() - t0) * 1000)
    return result


def _combine_ml_signals(hf: dict, local: dict) -> dict:
    hf_available = hf.get("available", False)
    local_available = local.get("available", False)

    if not hf_available and not local_available:
        return {
            "fast_path_eligible": False,
            "combined_verdict": None,
            "combined_confidence_pct": 0,
            "hf_result": hf,
            "local_result": local,
            "reason": "both_models_unavailable",
        }

    if hf_available and not local_available:
        conf = hf.get("ml_confidence", 0)
        eligible = conf >= (ML_FAST_PATH_THRESHOLD + 0.05)
        return {
            "fast_path_eligible": eligible,
            "combined_verdict": hf.get("ml_verdict"),
            "combined_confidence_pct": int(conf * 100),
            "hf_result": hf,
            "local_result": local,
            "reason": "hf_only",
        }

    if local_available and not hf_available:
        conf = local.get("ml_confidence", 0)
        eligible = conf >= (ML_FAST_PATH_THRESHOLD + 0.05)
        return {
            "fast_path_eligible": eligible,
            "combined_verdict": local.get("ml_verdict"),
            "combined_confidence_pct": int(conf * 100),
            "hf_result": hf,
            "local_result": local,
            "reason": "local_only",
        }

    hf_verdict = hf.get("ml_verdict")
    local_verdict = local.get("ml_verdict")
    models_agree = hf_verdict == local_verdict

    avg_confidence = (hf.get("ml_confidence", 0) + local.get("ml_confidence", 0)) / 2
    eligible = models_agree and avg_confidence >= ML_FAST_PATH_THRESHOLD

    return {
        "fast_path_eligible": eligible,
        "combined_verdict": hf_verdict if models_agree else None,
        "combined_confidence_pct": int(avg_confidence * 100),
        "models_agree": models_agree,
        "hf_result": hf,
        "local_result": local,
        "reason": "both_agree" if models_agree else "models_disagree",
    }


async def _run_huggingface_model(text: str, request_id: str) -> dict:
    signal = await hf_fake_news_classifier.classify(text, request_id=request_id)
    if signal is None:
        return {"ml_verdict": None, "ml_confidence": 0.0, "available": False}

    lowered = text.lower()
    if signal.label == "TRUE" and signal.confidence >= 95 and any(term in lowered for term in _OBVIOUS_FAKE_TERMS):
        return {"ml_verdict": None, "ml_confidence": 0.0, "available": False, "reason": "hf_conflict_filtered"}

    verdict = "FAKE" if signal.label == "FAKE" else "REAL"
    return {
        "ml_verdict": verdict,
        "ml_confidence": signal.confidence / 100,
        "available": True,
        "model_id": signal.model_id,
    }
