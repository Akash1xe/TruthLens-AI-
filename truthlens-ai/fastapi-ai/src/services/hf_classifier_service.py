from __future__ import annotations

import asyncio
import logging
import os
from dataclasses import dataclass
from typing import Any

from dotenv import load_dotenv

LOGGER = logging.getLogger("truthlens.hf_classifier")
load_dotenv()


@dataclass
class FakeNewsModelSignal:
    label: str
    confidence: int
    raw_label: str
    model_id: str


class HFFakeNewsClassifierService:
    def __init__(self) -> None:
        self.model_id = os.getenv("HF_FAKE_NEWS_MODEL", "hamzab/roberta-fake-news-classification")
        self.enabled = os.getenv("HF_FAKE_NEWS_ENABLED", "true").lower() not in {"0", "false", "no"}
        self.device = int(os.getenv("HF_FAKE_NEWS_DEVICE", "-1"))
        self._pipeline: Any | None = None
        self._load_lock = asyncio.Lock()

    async def classify(self, text: str, request_id: str = "unknown") -> FakeNewsModelSignal | None:
        if not self.enabled:
            return None

        try:
            classifier = await self._get_pipeline()
            result = await asyncio.to_thread(classifier, text[:4000], truncation=True, max_length=512)
            payload = result[0] if isinstance(result, list) and result else result
            if not isinstance(payload, dict):
                return None

            raw_label = str(payload.get("label", "")).strip()
            normalized = self._normalize_label(raw_label)
            if normalized is None:
                LOGGER.warning("[%s] Unsupported HF classifier label: %s", request_id, raw_label)
                return None

            score = payload.get("score", 0)
            try:
                confidence = max(0, min(100, int(round(float(score) * 100))))
            except (TypeError, ValueError):
                confidence = 0

            return FakeNewsModelSignal(
                label=normalized,
                confidence=confidence,
                raw_label=raw_label,
                model_id=self.model_id,
            )
        except Exception as exc:  # noqa: BLE001
            LOGGER.warning("[%s] Hugging Face fake-news classifier unavailable: %s", request_id, exc)
            return None

    async def _get_pipeline(self) -> Any:
        if self._pipeline is not None:
            return self._pipeline

        async with self._load_lock:
            if self._pipeline is None:
                self._pipeline = await asyncio.to_thread(self._build_pipeline)
        return self._pipeline

    def _build_pipeline(self) -> Any:
        from transformers import AutoModelForSequenceClassification, AutoTokenizer, pipeline

        tokenizer = AutoTokenizer.from_pretrained(self.model_id)
        model = AutoModelForSequenceClassification.from_pretrained(self.model_id)
        LOGGER.info("Loaded Hugging Face fake-news classifier: %s", self.model_id)
        return pipeline("text-classification", model=model, tokenizer=tokenizer, device=self.device)

    def _normalize_label(self, raw_label: str) -> str | None:
        normalized = raw_label.strip().upper().replace(" ", "_")
        if normalized in {"FAKE", "FALSE"}:
            return "FAKE"
        if normalized in {"TRUE", "REAL", "NOT_FAKE"}:
            return "TRUE"
        return None


hf_fake_news_classifier = HFFakeNewsClassifierService()
