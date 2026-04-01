from __future__ import annotations

import logging
import os
import shutil

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.routes.analyze import router as analyze_router
from src.routes.intelligence import router as intelligence_router
from src.routes.upload import router as upload_router

load_dotenv()

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)

app = FastAPI(title="TruthLens AI Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("EXPRESS_ORIGIN", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event() -> None:
    logger = logging.getLogger("truthlens.main")
    logger.info("TruthLens AI Engine ready")
    if not shutil.which("tesseract"):
        logger.warning("Tesseract not found in PATH. Image OCR will fail. Install tesseract-ocr.")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(analyze_router)
app.include_router(upload_router)
app.include_router(intelligence_router)
