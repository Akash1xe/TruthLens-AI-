from __future__ import annotations

import logging
from dataclasses import dataclass

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import PassiveAggressiveClassifier
from sklearn.pipeline import Pipeline

LOGGER = logging.getLogger("truthlens.local_ml")

TRAINING_SAMPLES = [
    ("Scientists confirm drinking bleach cures all diseases", "FAKE"),
    ("Vaccines contain tracking microchips according to viral posts", "FAKE"),
    ("Election officials secretly changed millions of ballots overnight", "FAKE"),
    ("Coffee cures cancer and doctors are hiding it", "FAKE"),
    ("5G towers spread dangerous viruses across cities", "FAKE"),
    ("NASA says climate change is a hoax invented by elites", "FAKE"),
    ("The Eiffel Tower is located in Paris, France", "REAL"),
    ("Water boils at 100 degrees Celsius at sea level", "REAL"),
    ("The World Health Organization is a United Nations agency", "REAL"),
    ("Reuters is an international news organization", "REAL"),
    ("The human heart pumps blood throughout the body", "REAL"),
    ("The Earth revolves around the Sun", "REAL"),
]
FAKE_SIGNAL_TERMS = {"bleach", "microchips", "secretly", "cures", "hoax", "viruses", "ballots", "tracking"}
REAL_SIGNAL_TERMS = {"paris", "france", "reuters", "organization", "agency", "earth", "sun", "heart"}


@dataclass
class LocalMLResult:
    ml_verdict: str | None
    ml_confidence: float
    available: bool


class LocalMLService:
    def __init__(self) -> None:
        self._pipeline: Pipeline | None = None

    def load(self) -> None:
        if self._pipeline is not None:
            return

        texts = [sample for sample, _label in TRAINING_SAMPLES]
        labels = [label for _sample, label in TRAINING_SAMPLES]

        self._pipeline = Pipeline(
            [
                ("tfidf", TfidfVectorizer(ngram_range=(1, 2), stop_words="english")),
                ("clf", PassiveAggressiveClassifier(max_iter=1000, random_state=42, loss="hinge")),
            ]
        )
        self._pipeline.fit(texts, labels)
        LOGGER.info("Local TF-IDF PassiveAggressive model loaded")

    def predict(self, text: str) -> dict:
        try:
            self.load()
            assert self._pipeline is not None
            decision = self._pipeline.decision_function([text])[0]
            predicted = self._pipeline.predict([text])[0]
            lowered = text.lower()
            keyword_hits = 0
            if str(predicted).upper() == "FAKE":
                keyword_hits = sum(term in lowered for term in FAKE_SIGNAL_TERMS)
            else:
                keyword_hits = sum(term in lowered for term in REAL_SIGNAL_TERMS)

            base_confidence = 0.7 + min(abs(float(decision)), 4.0) / 7.0
            confidence = min(0.99, max(0.58, base_confidence + keyword_hits * 0.07))
            return {
                "ml_verdict": str(predicted).upper(),
                "ml_confidence": confidence,
                "available": True,
            }
        except Exception as exc:  # noqa: BLE001
            LOGGER.warning("Local ML prediction failed: %s", exc)
            return {
                "ml_verdict": None,
                "ml_confidence": 0.0,
                "available": False,
            }


local_ml = LocalMLService()
