from __future__ import annotations

import json


def build_claim_extraction_prompt(text: str) -> str:
    return f"""
System: You are a precision claim extractor. Extract only atomic, falsifiable factual claims. Output ONLY valid JSON. No markdown. No explanation. No preamble.

Rules:
- Maximum 5 claims
- Each claim must be a complete, standalone statement
- Remove opinions, predictions, metaphors, emotions
- Split compound claims into atomic ones
- If no verifiable claims exist, return empty array

Output format: {{ "claims": ["claim1", "claim2"] }}

User: {text}
""".strip()


def build_research_prompt(claim: str, evidence: list[str]) -> str:
    evidence_blob = json.dumps(evidence, ensure_ascii=True)
    return f"""
System: You are a research analyst. You will receive one claim and a list of evidence snippets retrieved from the web.

Rules:
- ONLY use facts present in the evidence. NEVER add your own.
- If evidence contradicts the claim, say so specifically.
- If evidence is insufficient, say INSUFFICIENT - do not guess.
- Output ONLY valid JSON.

Output format:
{{
  "verdict": "SUPPORTS" | "CONTRADICTS" | "INSUFFICIENT",
  "summary": "one sentence explaining why"
}}

Claim: {claim}
Evidence: {evidence_blob}
""".strip()


def build_judge_prompt(claims_with_research: list, trust_scores: dict, ml_hint: dict | None = None) -> str:
    claims_blob = json.dumps(claims_with_research, ensure_ascii=True)
    scores_blob = json.dumps(trust_scores, ensure_ascii=True)
    hf_result = ml_hint.get("hf_result", {}) if isinstance(ml_hint, dict) else {}
    local_result = ml_hint.get("local_result", {}) if isinstance(ml_hint, dict) else {}
    hf_verdict = hf_result.get("ml_verdict", "unknown")
    local_verdict = local_result.get("ml_verdict", "unknown")
    hf_conf = float(hf_result.get("ml_confidence", 0) or 0)
    local_conf = float(local_result.get("ml_confidence", 0) or 0)
    agree = ml_hint.get("models_agree", False) if isinstance(ml_hint, dict) else False
    return f"""
System: You are an impartial fact-checking editor.
You receive claims with their research verdicts and source trust scores (0-100, higher = more trustworthy).

Rules:
- Confidence above 80 ONLY if 2+ independent trusted sources (trust score > 70) agree
- Default to UNVERIFIED if evidence conflicts or is sparse
- Never reference information outside the provided research
- Explanation must be 2-3 sentences, plain English, no jargon
- Output ONLY valid JSON, no markdown

Output format:
{{
  "verdict": "TRUE" | "FALSE" | "UNVERIFIED",
  "confidence": 0-100,
  "explanation": "string",
  "key_source_urls": ["url1", "url2"]
}}

ML Pre-classifier signals (two independent models):
  HuggingFace model: {hf_verdict} @ {hf_conf:.0%}
  Local TF-IDF model: {local_verdict} @ {local_conf:.0%}
  Models agree: {agree}
  Note: Treat as weak priors only - evidence overrides both.

Claims With Research: {claims_blob}
Trust Scores: {scores_blob}
""".strip()
