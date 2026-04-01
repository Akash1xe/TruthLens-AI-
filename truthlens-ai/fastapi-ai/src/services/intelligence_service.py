from __future__ import annotations

import hashlib
import re
from datetime import UTC, datetime, timedelta
from urllib.parse import urlparse

from src.models.schemas import (
    AlertResponse,
    ChainStep,
    FactCheckClaim,
    FactCheckEvidence,
    FactCheckResponse,
    ManipulationResponse,
    TrustGraphEdge,
    TrustGraphNode,
    TrustGraphResponse,
)
from src.services.hf_classifier_service import hf_fake_news_classifier
from src.services.search_service import search_evidence
from src.services.trust_scorer import score_source

EVIDENCE_LIBRARY = [
    {
        "keywords": {"election", "vote", "ballot", "fraud"},
        "status": "verified",
        "evidence": [
            {
                "title": "Election officials reject widespread ballot tampering claims",
                "source": "AP News",
                "url": "https://apnews.com/hub/election-2024",
            },
            {
                "title": "State audit reports show certified vote counts matched recounts",
                "source": "Reuters",
                "url": "https://www.reuters.com/world/us/elections/",
            },
        ],
    },
    {
        "keywords": {"vaccine", "microchip", "5g", "tracking"},
        "status": "false",
        "evidence": [
            {
                "title": "No evidence vaccines contain tracking microchips",
                "source": "WHO",
                "url": "https://www.who.int/news-room/feature-stories/detail/vaccine-misinformation-management-field-guide",
            },
            {
                "title": "Scientists debunk 5G and vaccine conspiracy claims",
                "source": "Reuters Fact Check",
                "url": "https://www.reuters.com/fact-check/",
            },
        ],
    },
    {
        "keywords": {"climate", "hoax", "temperature", "warming"},
        "status": "false",
        "evidence": [
            {
                "title": "Global temperature records continue to show warming trend",
                "source": "NASA",
                "url": "https://climate.nasa.gov/",
            },
            {
                "title": "Climate datasets confirm long-term warming",
                "source": "NOAA",
                "url": "https://www.noaa.gov/climate",
            },
        ],
    },
    {
        "keywords": {"economy", "jobs", "inflation", "market"},
        "status": "verified",
        "evidence": [
            {
                "title": "Labor market report tracks monthly jobs growth",
                "source": "U.S. Bureau of Labor Statistics",
                "url": "https://www.bls.gov/",
            },
            {
                "title": "Inflation dashboards provide official CPI updates",
                "source": "U.S. Bureau of Labor Statistics",
                "url": "https://www.bls.gov/cpi/",
            },
        ],
    },
    {
        "keywords": {"celebrity", "dead", "hospital", "secret"},
        "status": "unverified",
        "evidence": [
            {
                "title": "Entertainment desk has not confirmed the viral claim",
                "source": "BBC News",
                "url": "https://www.bbc.com/news/entertainment_and_arts",
            },
            {
                "title": "No official statement was found from the publicist",
                "source": "The Guardian",
                "url": "https://www.theguardian.com/tone/obituaries",
            },
        ],
    },
]

CLICKBAIT_WORDS = {
    "shocking",
    "explosive",
    "unbelievable",
    "secret",
    "viral",
    "banned",
    "exposed",
    "must-see",
    "truth",
    "destroyed",
}
EMOTIONAL_WORDS = {
    "outrage",
    "furious",
    "terrifying",
    "heartbreaking",
    "disaster",
    "panic",
    "horrifying",
    "stunning",
}
MISLEADING_PHRASES = {
    "people are saying",
    "many believe",
    "critics say",
    "they don't want you to know",
    "sources say",
    "everyone knows",
}
BIAS_WORDS = {
    "obviously",
    "clearly",
    "undeniably",
    "corrupt",
    "propaganda",
    "agenda",
}

TRUST_GRAPH = TrustGraphResponse(
    nodes=[
        TrustGraphNode(id="twitter", label="Twitter/X", credibility="low", group="social"),
        TrustGraphNode(id="telegram", label="Telegram", credibility="low", group="social"),
        TrustGraphNode(id="blog", label="Independent Blog", credibility="medium", group="blog"),
        TrustGraphNode(id="regional", label="Regional News", credibility="medium", group="media"),
        TrustGraphNode(id="reuters", label="Reuters", credibility="high", group="media"),
        TrustGraphNode(id="ap", label="AP News", credibility="high", group="media"),
        TrustGraphNode(id="snopes", label="Snopes", credibility="high", group="factcheck"),
    ],
    edges=[
        TrustGraphEdge(source="twitter", target="telegram", weight=70),
        TrustGraphEdge(source="twitter", target="blog", weight=58),
        TrustGraphEdge(source="telegram", target="blog", weight=42),
        TrustGraphEdge(source="blog", target="regional", weight=66),
        TrustGraphEdge(source="regional", target="reuters", weight=38),
        TrustGraphEdge(source="regional", target="ap", weight=40),
        TrustGraphEdge(source="reuters", target="snopes", weight=75),
        TrustGraphEdge(source="ap", target="snopes", weight=72),
    ],
)


def _normalize_whitespace(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def _tokenize(value: str) -> set[str]:
    return {token for token in re.findall(r"[a-zA-Z0-9']+", value.lower()) if len(token) > 2}


def _extract_claim_candidates(title: str, content: str) -> list[str]:
    sentences = re.split(r"(?<=[.!?])\s+", _normalize_whitespace(content))
    candidates: list[str] = []

    if title.strip():
        candidates.append(_normalize_whitespace(title))

    for sentence in sentences:
        cleaned = sentence.strip(" -")
        if 40 <= len(cleaned) <= 220:
            candidates.append(cleaned)

    unique: list[str] = []
    seen: set[str] = set()
    for candidate in candidates:
        lowered = candidate.lower()
        if lowered not in seen:
            seen.add(lowered)
            unique.append(candidate)
        if len(unique) == 4:
            break
    return unique or [title.strip(), _normalize_whitespace(content[:180])]


def _match_evidence(claim: str) -> FactCheckClaim:
    claim_tokens = _tokenize(claim)
    best_match: dict | None = None
    best_score = 0

    for entry in EVIDENCE_LIBRARY:
        overlap = len(claim_tokens.intersection(entry["keywords"]))
        if overlap > best_score:
            best_score = overlap
            best_match = entry

    if best_match is None or best_score == 0:
        return FactCheckClaim(claim=claim, status="unverified", evidence=[])

    evidence = [FactCheckEvidence(**item) for item in best_match["evidence"]]
    return FactCheckClaim(claim=claim, status=best_match["status"], evidence=evidence)


async def fact_check_article(title: str, content: str) -> FactCheckResponse:
    # Reuse the already-loaded classifier as a secondary signal, then combine it with claim-level evidence matches.
    combined = build_combined_text(title, content)
    classifier_signal = await hf_fake_news_classifier.classify(combined, request_id="fact-check")
    claim_results = [_match_evidence(claim) for claim in _extract_claim_candidates(title, content)]

    verified = sum(claim.status == "verified" for claim in claim_results)
    false = sum(claim.status == "false" for claim in claim_results)
    unverified = sum(claim.status == "unverified" for claim in claim_results)

    verdict = "Uncertain"
    confidence = 55

    if false > verified:
        verdict = "Fake"
        confidence = 68 + false * 8
    elif verified > false and unverified <= verified:
        verdict = "Real"
        confidence = 64 + verified * 8

    if classifier_signal is not None:
        if classifier_signal.label == "FAKE" and classifier_signal.confidence >= 82:
            verdict = "Fake"
            confidence = max(confidence, classifier_signal.confidence)
        elif classifier_signal.label == "TRUE" and classifier_signal.confidence >= 80 and verdict != "Fake":
            verdict = "Real"
            confidence = max(confidence, classifier_signal.confidence)
        elif verdict == "Uncertain":
            confidence = max(confidence, min(78, classifier_signal.confidence))

    return FactCheckResponse(verdict=verdict, confidence=min(confidence, 99), claims=claim_results)


async def detect_manipulation(title: str, content: str) -> ManipulationResponse:
    # Lightweight hackathon-friendly heuristics keep this fast and fully local.
    combined = build_combined_text(title, content).lower()
    clickbait_hits = sum(word in combined for word in CLICKBAIT_WORDS)
    emotional_hits = sum(word in combined for word in EMOTIONAL_WORDS)
    misleading_hits = sum(phrase in combined for phrase in MISLEADING_PHRASES)
    bias_hits = sum(word in combined for word in BIAS_WORDS)

    flags: list[str] = []
    if clickbait_hits > 0:
        flags.append("clickbait")
    if emotional_hits > 1 or emotional_hits + misleading_hits > 2:
        flags.append("emotional")
    if misleading_hits > 0 or bias_hits > 1:
        flags.append("biased")

    question_mark_boost = combined.count("?") * 4
    uppercase_words = re.findall(r"\b[A-Z]{4,}\b", f"{title} {content}")
    uppercase_boost = min(len(uppercase_words) * 3, 12)

    score = min(
        100,
        clickbait_hits * 18 + emotional_hits * 12 + misleading_hits * 16 + bias_hits * 10 + question_mark_boost + uppercase_boost,
    )
    return ManipulationResponse(manipulation_score=score, flags=flags)


async def build_chain(title: str, content: str) -> list[ChainStep]:
    combined = build_combined_text(title, content)
    lowered = combined.lower()
    digest = hashlib.sha256(combined.encode("utf-8")).digest()
    now = datetime.now(UTC)

    manipulation = await detect_manipulation(title, content)
    claim_results = [_match_evidence(claim) for claim in _extract_claim_candidates(title, content)]
    evidence_results = await search_evidence(title or content[:120], request_id="track-chain")

    source_steps: list[tuple[str, str]] = []
    social_heavy = any(keyword in lowered for keyword in {"viral", "thread", "tweet", "post", "telegram", "breaking"}) or manipulation.manipulation_score >= 55

    if social_heavy:
        source_steps.append((_pick_variant(["Twitter/X", "Telegram", "WhatsApp Forward"], digest[0]), "low"))
    else:
        source_steps.append((_pick_variant(["Community Forum", "Local Newsletter", "Niche Substack"], digest[0]), "low"))

    source_steps.append((_pick_variant(["Independent Blog", "YouTube Commentary", "Facebook Group"], digest[1]), "medium" if manipulation.manipulation_score < 70 else "low"))

    for item in evidence_results[:2]:
        label = _label_source(item.get("url", ""))
        credibility = _credibility_from_score(score_source(item.get("url", "")))
        if label and label not in [name for name, _cred in source_steps]:
            source_steps.append((label, credibility))

    false_claims = sum(claim.status == "false" for claim in claim_results)
    verified_claims = sum(claim.status == "verified" for claim in claim_results)
    if false_claims > 0:
        source_steps.append((_pick_variant(["Reuters Fact Check", "Snopes", "FactCheck.org"], digest[2]), "high"))
    elif verified_claims > 0:
        source_steps.append((_pick_variant(["Reuters", "AP News", "BBC News"], digest[2]), "high"))
    else:
        source_steps.append((_pick_variant(["Regional News Desk", "National News Site", "Wire Service Desk"], digest[2]), "medium"))

    unique_steps: list[tuple[str, str]] = []
    seen_sources: set[str] = set()
    for source, credibility in source_steps:
        if source not in seen_sources:
            seen_sources.add(source)
            unique_steps.append((source, credibility))
        if len(unique_steps) == 5:
            break

    while len(unique_steps) < 5:
        fallback_source = _pick_variant(
            ["Regional News Desk", "National News Site", "Independent Fact Checker", "Open Source Researchers"],
            digest[len(unique_steps)],
        )
        fallback_credibility = "high" if "Fact" in fallback_source or "Researchers" in fallback_source else "medium"
        if fallback_source not in seen_sources:
            seen_sources.add(fallback_source)
            unique_steps.append((fallback_source, fallback_credibility))

    hour_offsets = _build_hour_offsets(digest, len(unique_steps))
    return [
        ChainStep(
            source=source,
            time=(now - timedelta(hours=hours_ago)).isoformat(),
            credibility=credibility,
        )
        for (source, credibility), hours_ago in zip(unique_steps, hour_offsets, strict=False)
    ]


def get_trust_graph() -> TrustGraphResponse:
    return TRUST_GRAPH


async def build_alert(title: str, content: str) -> AlertResponse:
    combined = build_combined_text(title, content)
    classifier_signal = await hf_fake_news_classifier.classify(combined, request_id="alerts")
    manipulation = await detect_manipulation(title, content)

    fake_signal = classifier_signal is not None and classifier_signal.label == "FAKE" and classifier_signal.confidence >= 80
    manipulative_signal = manipulation.manipulation_score >= 70

    if fake_signal or manipulative_signal:
        reasons: list[str] = []
        if fake_signal and classifier_signal is not None:
            reasons.append(f"model confidence is {classifier_signal.confidence}% fake")
        if manipulative_signal:
            reasons.append(f"manipulation score is {manipulation.manipulation_score}/100")
        message = "This news is likely misleading"
        if reasons:
            message = f"This news is likely misleading because {' and '.join(reasons)}."
        return AlertResponse(alert=True, message=message)

    return AlertResponse(alert=False, message="No high-risk alert triggered for this item.")


def build_combined_text(title: str, content: str) -> str:
    title_text = _normalize_whitespace(title)
    content_text = _normalize_whitespace(content)
    if not title_text:
        return content_text
    return f"{title_text}. {content_text}"


def _pick_variant(options: list[str], seed_value: int) -> str:
    return options[seed_value % len(options)]


def _build_hour_offsets(digest: bytes, count: int) -> list[int]:
    current = 2 + digest[3] % 4
    offsets = [current]
    for index in range(1, count):
        current += 1 + digest[3 + index] % 4
        offsets.append(current)
    return sorted(offsets, reverse=True)


def _label_source(url: str) -> str:
    domain = urlparse(url).netloc.lower().replace("www.", "")
    if not domain:
        return ""

    known_labels = {
        "reuters.com": "Reuters",
        "apnews.com": "AP News",
        "bbc.com": "BBC News",
        "bbc.co.uk": "BBC News",
        "snopes.com": "Snopes",
        "factcheck.org": "FactCheck.org",
        "politifact.com": "PolitiFact",
        "wikipedia.org": "Wikipedia",
        "who.int": "WHO",
        "nytimes.com": "The New York Times",
        "theguardian.com": "The Guardian",
    }
    for known_domain, label in known_labels.items():
        if domain == known_domain or domain.endswith("." + known_domain):
            return label

    stem = domain.split(".")[0].replace("-", " ").strip()
    return stem.title() if stem else domain


def _credibility_from_score(score: int) -> str:
    if score >= 80:
        return "high"
    if score >= 45:
        return "medium"
    return "low"
