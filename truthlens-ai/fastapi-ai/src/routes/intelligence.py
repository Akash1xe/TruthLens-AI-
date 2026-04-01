from __future__ import annotations

from fastapi import APIRouter

from src.models.schemas import (
    AlertResponse,
    ChainStep,
    FactCheckResponse,
    ManipulationResponse,
    NewsContentRequest,
    TrustGraphResponse,
)
from src.services.intelligence_service import (
    build_alert,
    build_chain,
    detect_manipulation,
    fact_check_article,
    get_trust_graph,
)

router = APIRouter(tags=["intelligence"])


@router.post("/fact-check", response_model=FactCheckResponse)
async def fact_check(payload: NewsContentRequest) -> FactCheckResponse:
    return await fact_check_article(payload.title, payload.content)


@router.post("/detect-manipulation", response_model=ManipulationResponse)
async def detect_manipulation_route(payload: NewsContentRequest) -> ManipulationResponse:
    return await detect_manipulation(payload.title, payload.content)


@router.post("/track-chain", response_model=list[ChainStep])
async def track_chain(payload: NewsContentRequest) -> list[ChainStep]:
    return await build_chain(payload.title, payload.content)


@router.get("/trust-graph", response_model=TrustGraphResponse)
async def trust_graph() -> TrustGraphResponse:
    return get_trust_graph()


@router.post("/alerts", response_model=AlertResponse)
async def alerts(payload: NewsContentRequest) -> AlertResponse:
    return await build_alert(payload.title, payload.content)
