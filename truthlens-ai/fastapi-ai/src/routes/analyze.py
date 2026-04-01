from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException

from src.models.schemas import AnalysisResult, AnalyzeRequest
from src.services.verdict_service import run_pipeline

LOGGER = logging.getLogger("truthlens.routes.analyze")
router = APIRouter(prefix="/ai", tags=["analysis"])


@router.post("/analyze", response_model=AnalysisResult)
async def analyze(payload: AnalyzeRequest) -> AnalysisResult:
    try:
        LOGGER.info("[%s] Received analysis request", payload.request_id)
        if payload.type == "url":
            raise HTTPException(status_code=400, detail="Use /ai/analyze/url for URL analysis.")
        if not payload.text:
            raise HTTPException(status_code=400, detail="text is required for this input type.")

        result = await run_pipeline(payload.text, payload.request_id, payload.type)
        result.input_type = payload.type
        result.source_label = "Voice input" if payload.type == "voice" else "Direct text input"
        return result
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001
        LOGGER.exception("[%s] Unhandled analyze error: %s", payload.request_id, exc)
        raise HTTPException(status_code=500, detail="Unable to complete analysis at this time.") from exc
