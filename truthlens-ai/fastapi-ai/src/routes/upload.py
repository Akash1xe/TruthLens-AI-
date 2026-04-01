from __future__ import annotations

import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile

from src.models.schemas import AnalysisResult, URLAnalyzeRequest
from src.services.ocr_service import extract_text_from_image
from src.services.pdf_service import extract_text_from_pdf
from src.services.scraper_service import scrape_url
from src.services.verdict_service import run_pipeline

router = APIRouter(tags=["uploads"])
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


@router.post("/ai/analyze/image", response_model=AnalysisResult)
async def analyze_image(file: UploadFile = File(...)) -> AnalysisResult:
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Only image files accepted")

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large. Maximum 10MB.")

    ocr_result = await extract_text_from_image(image_bytes)
    if not ocr_result["success"]:
        raise HTTPException(status_code=422, detail=ocr_result["error"])

    result = await run_pipeline(text=ocr_result["text"], request_id=str(uuid.uuid4()), input_type="image")
    result.input_type = "image"
    result.source_label = "Analyzed from screenshot"
    result.ocr_char_count = ocr_result["char_count"]
    return result


@router.post("/ai/analyze/url", response_model=AnalysisResult)
async def analyze_url(payload: URLAnalyzeRequest) -> AnalysisResult:
    scraped = await scrape_url(str(payload.url))
    if not scraped["success"]:
        raise HTTPException(status_code=422, detail=scraped["error"])

    result = await run_pipeline(text=scraped["text"], request_id=payload.request_id, input_type="url")
    result.input_type = "url"
    result.source_label = f"Scraped from {scraped['domain']}"
    result.scraped_title = scraped["title"]
    result.scraped_domain = scraped["domain"]
    return result


@router.post("/ai/analyze/pdf", response_model=AnalysisResult)
async def analyze_pdf(file: UploadFile = File(...)) -> AnalysisResult:
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files accepted")

    pdf_bytes = await file.read()
    if len(pdf_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF too large. Maximum 20MB.")

    pdf_result = await extract_text_from_pdf(pdf_bytes)
    if not pdf_result["success"]:
        raise HTTPException(status_code=422, detail=pdf_result["error"])

    result = await run_pipeline(text=pdf_result["text"], request_id=str(uuid.uuid4()), input_type="pdf")
    result.input_type = "pdf"
    result.source_label = f"Extracted from PDF ({pdf_result['page_count']} pages)"
    return result
