from __future__ import annotations

import logging
import re
from html import unescape
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup

LOGGER = logging.getLogger(__name__)
BLOCKED_DOMAINS = [
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
    "169.254.",
    "10.",
    "192.168.",
    "172.16.",
]
CONTENT_HINTS = ("article", "content", "story", "post-body", "entry-content")


async def scrape_url(url: str) -> dict:
    try:
        parsed = urlparse(url)
        if parsed.scheme not in {"http", "https"}:
            raise ValueError("Invalid or unsafe URL")

        hostname = (parsed.hostname or "").lower()
        if not hostname or any(hostname == blocked or hostname.startswith(blocked) for blocked in BLOCKED_DOMAINS):
            raise ValueError("Invalid or unsafe URL")

        async with httpx.AsyncClient(
            timeout=15.0,
            follow_redirects=True,
            max_redirects=5,
            headers={"User-Agent": "TruthLensBot/1.0"},
        ) as client:
            response = await client.get(url)

        if response.status_code != 200:
            raise ValueError(f"URL returned {response.status_code}")

        soup = BeautifulSoup(response.text, "lxml")
        for tag in soup(["script", "style", "noscript"]):
            tag.decompose()

        paragraphs = _extract_paragraphs(soup)
        cleaned_text = _clean_paragraphs(paragraphs)
        title = _extract_title(soup, hostname)

        if len(cleaned_text) < 100:
            raise ValueError("Could not extract article content. Try copying the text directly.")

        return {
            "text": cleaned_text[:4000],
            "title": title,
            "success": True,
            "domain": parsed.netloc,
            "error": None,
        }
    except Exception as exc:  # noqa: BLE001
        LOGGER.warning("URL scraping failed for %s: %s", url, exc)
        return {
            "text": "",
            "title": "",
            "success": False,
            "domain": urlparse(url).netloc,
            "error": str(exc),
        }


def _extract_paragraphs(soup: BeautifulSoup) -> list[str]:
    article = soup.find("article")
    if article:
        return [p.get_text(" ", strip=True) for p in article.find_all("p")]

    for tag in soup.find_all(True, class_=True):
        class_names = " ".join(tag.get("class", []))
        lowered = class_names.lower()
        if any(hint in lowered for hint in CONTENT_HINTS):
            paragraphs = [p.get_text(" ", strip=True) for p in tag.find_all("p")]
            if paragraphs:
                return paragraphs

    main = soup.find("main")
    if main:
        paragraphs = [p.get_text(" ", strip=True) for p in main.find_all("p")]
        if paragraphs:
            return paragraphs

    return [p.get_text(" ", strip=True) for p in soup.find_all("p")]


def _clean_paragraphs(paragraphs: list[str]) -> str:
    cleaned_lines: list[str] = []
    for paragraph in paragraphs:
        text = unescape(paragraph).strip()
        text = re.sub(r"\s+", " ", text)
        if len(text) < 30:
            continue
        cleaned_lines.append(text)
    return "\n\n".join(cleaned_lines).strip()


def _extract_title(soup: BeautifulSoup, fallback_domain: str) -> str:
    h1 = soup.find("h1")
    if h1:
        title = h1.get_text(" ", strip=True)
        if title:
            return title

    title_tag = soup.find("title")
    if title_tag:
        title = title_tag.get_text(" ", strip=True)
        if title:
            return title

    return fallback_domain
