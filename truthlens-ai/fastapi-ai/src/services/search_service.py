from __future__ import annotations

import html
import asyncio
import logging
import os
import re
from urllib.parse import quote_plus
from xml.etree import ElementTree

import httpx
from dotenv import load_dotenv
from duckduckgo_search import DDGS

LOGGER = logging.getLogger("truthlens.search")
load_dotenv()


async def search_evidence(claim: str, request_id: str = "unknown") -> list[dict]:
    news_key = os.getenv("NEWS_API_KEY")
    results: list[dict] = []
    seen_urls: set[str] = set()

    async with httpx.AsyncClient(
        timeout=10.0,
        headers={"User-Agent": "TruthLensAI/1.0 (truthlens-demo@example.com)"},
    ) as client:
        if news_key:
            try:
                news_resp = await client.get(
                    "https://newsapi.org/v2/everything",
                    params={"q": claim, "pageSize": 4, "language": "en", "apiKey": news_key},
                )
                news_resp.raise_for_status()
                for article in news_resp.json().get("articles", []):
                    _add_result(
                        results,
                        seen_urls,
                        {
                            "url": article.get("url", ""),
                            "title": article.get("title", ""),
                            "snippet": article.get("description", "") or article.get("content", "") or "",
                        },
                    )
            except Exception as exc:  # noqa: BLE001
                LOGGER.warning("[%s] NewsAPI lookup failed: %s", request_id, exc)
        else:
            LOGGER.warning("[%s] NEWS_API_KEY missing; skipping NewsAPI lookup", request_id)

        try:
            for item in await _search_duckduckgo(f"{claim} fact check", max_results=4):
                _add_result(results, seen_urls, item)
        except Exception as exc:  # noqa: BLE001
            LOGGER.warning("[%s] DuckDuckGo search failed: %s", request_id, exc)

        if len(results) < 5:
            try:
                await _fetch_google_news_rss(client, claim, results, seen_urls, request_id)
            except Exception as exc:  # noqa: BLE001
                LOGGER.warning("[%s] Google News RSS fallback failed: %s", request_id, exc)

        try:
            await _fetch_wikipedia_summary(client, claim, results, seen_urls, request_id)
        except Exception as exc:  # noqa: BLE001
            LOGGER.warning("[%s] Wikipedia fallback failed: %s", request_id, exc)

    return results[:8]


async def _search_duckduckgo(query: str, max_results: int = 4) -> list[dict]:
    """
    Free web search via DuckDuckGo — no API key required.
    Returns list of { url, title, snippet } dicts.
    """
    try:
        results = []
        loop = asyncio.get_event_loop()

        def _sync_search():
            with DDGS() as ddgs:
                return list(ddgs.text(query, max_results=max_results, safesearch="moderate"))

        raw = await loop.run_in_executor(None, _sync_search)

        for r in raw:
            results.append(
                {
                    "url": r.get("href", ""),
                    "title": r.get("title", ""),
                    "snippet": r.get("body", ""),
                }
            )

        return results

    except Exception as e:  # noqa: BLE001
        LOGGER.warning("DuckDuckGo search failed: %s", e)
        return []


def _add_result(results: list[dict], seen_urls: set[str], item: dict) -> None:
    url = item.get("url", "").strip()
    if not url or url in seen_urls:
        return
    seen_urls.add(url)
    results.append(
        {
            "url": url,
            "title": item.get("title", "").strip() or quote_plus(url),
            "snippet": item.get("snippet", "").strip(),
        }
    )


async def _fetch_google_news_rss(
    client: httpx.AsyncClient,
    claim: str,
    results: list[dict],
    seen_urls: set[str],
    request_id: str,
) -> None:
    response = await client.get(
        "https://news.google.com/rss/search",
        params={"q": claim, "hl": "en-US", "gl": "US", "ceid": "US:en"},
    )
    response.raise_for_status()
    root = ElementTree.fromstring(response.text)
    for item in root.findall(".//item")[:5]:
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        description = html.unescape((item.findtext("description") or "").strip())
        _add_result(
            results,
            seen_urls,
            {
                "url": link,
                "title": title,
                "snippet": _strip_tags(description),
            },
        )
    LOGGER.info("[%s] Added %s Google News RSS results", request_id, len(results))


async def _fetch_wikipedia_summary(
    client: httpx.AsyncClient,
    claim: str,
    results: list[dict],
    seen_urls: set[str],
    request_id: str,
) -> None:
    for query in _derive_wikipedia_queries(claim):
        search_response = await client.get(
            "https://en.wikipedia.org/w/api.php",
            params={
                "action": "opensearch",
                "search": query,
                "limit": 1,
                "namespace": 0,
                "format": "json",
            },
        )
        search_response.raise_for_status()
        payload = search_response.json()
        titles = payload[1] if len(payload) > 1 else []
        urls = payload[3] if len(payload) > 3 else []
        if not titles or not urls:
            continue

        page_title = str(titles[0]).replace(" ", "_")
        page_url = str(urls[0])
        summary_response = await client.get(f"https://en.wikipedia.org/api/rest_v1/page/summary/{page_title}")
        summary_response.raise_for_status()
        summary_payload = summary_response.json()
        _add_result(
            results,
            seen_urls,
            {
                "url": page_url,
                "title": summary_payload.get("title", page_title.replace("_", " ")),
                "snippet": summary_payload.get("extract", ""),
            },
        )
        LOGGER.info("[%s] Added Wikipedia summary fallback for %s using query %s", request_id, claim, query)
        return


def _strip_tags(value: str) -> str:
    return html.unescape(value).replace("<b>", "").replace("</b>", "").replace("<br>", " ").replace("<br/>", " ")


def _derive_wikipedia_queries(claim: str) -> list[str]:
    queries = [claim]
    title_tokens = re.findall(r"\b[A-Z][a-zA-Z]+\b", claim)
    if title_tokens:
        title_query = " ".join(title_tokens[:4])
        if title_query not in queries:
            queries.append(title_query)
    simplified = re.sub(r"\b(is|are|was|were|in|on|at|the|a|an|yesterday|today)\b", " ", claim, flags=re.IGNORECASE)
    simplified = re.sub(r"\s+", " ", simplified).strip()
    if simplified and simplified not in queries:
        queries.append(simplified)
    return queries
