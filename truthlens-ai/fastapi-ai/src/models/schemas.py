from __future__ import annotations

import uuid
from typing import Literal

from pydantic import BaseModel, Field, HttpUrl, field_validator


class AnalyzeRequest(BaseModel):
    text: str | None = Field(default=None, min_length=10, max_length=5000)
    type: Literal["text", "image", "url", "voice", "pdf"] = "text"
    url: HttpUrl | None = None
    request_id: str = Field(..., min_length=3, max_length=128)

    @field_validator("text")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise ValueError("text must be at least 10 characters long")
        return cleaned


class URLAnalyzeRequest(BaseModel):
    url: HttpUrl
    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()))


class ClaimResult(BaseModel):
    claim: str
    verdict: Literal["SUPPORTS", "CONTRADICTS", "INSUFFICIENT"]
    evidence_summary: str


class SourceResult(BaseModel):
    url: str
    title: str
    trust_score: int = Field(..., ge=0, le=100)


class AnalysisResult(BaseModel):
    request_id: str
    verdict: Literal["TRUE", "FALSE", "UNVERIFIED"]
    confidence: int = Field(..., ge=0, le=100)
    claims: list[str]
    explanation: str
    sources: list[SourceResult]
    ml_signal: dict | None = None
    input_type: str = "text"
    source_label: str = "Direct text input"
    ocr_char_count: int | None = None
    scraped_title: str | None = None
    scraped_domain: str | None = None
    normalized_text: str | None = None
    processing_time_ms: int = Field(..., ge=0)


class NewsContentRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=300)
    content: str = Field(..., min_length=20, max_length=10000)

    @field_validator("title", "content")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("value cannot be empty")
        return cleaned


class FactCheckEvidence(BaseModel):
    title: str
    source: str
    url: str


class FactCheckClaim(BaseModel):
    claim: str
    status: Literal["verified", "false", "unverified"]
    evidence: list[FactCheckEvidence]


class FactCheckResponse(BaseModel):
    verdict: Literal["Real", "Fake", "Uncertain"]
    confidence: int = Field(..., ge=0, le=100)
    claims: list[FactCheckClaim]


class ManipulationResponse(BaseModel):
    manipulation_score: int = Field(..., ge=0, le=100)
    flags: list[Literal["clickbait", "emotional", "biased"]]


class ChainStep(BaseModel):
    source: str
    time: str
    credibility: Literal["low", "medium", "high"]


class TrustGraphNode(BaseModel):
    id: str
    label: str
    credibility: Literal["low", "medium", "high"]
    group: Literal["social", "blog", "media", "factcheck"]


class TrustGraphEdge(BaseModel):
    source: str
    target: str
    weight: int = Field(..., ge=1, le=100)


class TrustGraphResponse(BaseModel):
    nodes: list[TrustGraphNode]
    edges: list[TrustGraphEdge]


class AlertResponse(BaseModel):
    alert: bool
    message: str
