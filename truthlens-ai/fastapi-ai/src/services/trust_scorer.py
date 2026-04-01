from urllib.parse import urlparse

# High-trust sources — known fact-checkers, major news, academia
TRUSTED_DOMAINS = {
    "snopes.com": 95,
    "factcheck.org": 95,
    "politifact.com": 93,
    "fullfact.org": 93,
    "Reuters Fact Check": 90,
    "apnews.com": 90,
    "reuters.com": 90,
    "bbc.com": 88,
    "bbc.co.uk": 88,
    "theguardian.com": 85,
    "nytimes.com": 85,
    "washingtonpost.com": 85,
    "npr.org": 85,
    "pbs.org": 83,
    "theatlantic.com": 80,
    "economist.com": 85,
    "who.int": 97,
    "cdc.gov": 97,
    "nih.gov": 96,
    "nature.com": 95,
    "science.org": 95,
    "sciencedirect.com": 88,
    "pubmed.ncbi.nlm.nih.gov": 95,
    "ncbi.nlm.nih.gov": 94,
    "gov.uk": 90,
    "europa.eu": 88,
    "un.org": 90,
}

BLOCKED_DOMAINS = {
    "infowars.com",
    "naturalnews.com",
    "beforeitsnews.com",
    "yournewswire.com",
    "newspunch.com",
    "worldnewsdailyreport.com",
    "empirenews.net",
    "thelastlineofdefense.org",
    "abcnews.com.co",
    "civictribune.com",
}


def score_source(url: str) -> int:
    """
    Returns trust score 0-100 for a given URL.
    No external API calls — pure static scoring.
    """
    if not url:
        return 50

    try:
        domain = urlparse(url).netloc.lower()
        if domain.startswith("www."):
            domain = domain[4:]
    except Exception:  # noqa: BLE001
        return 50

    if domain in BLOCKED_DOMAINS:
        return 8

    for blocked in BLOCKED_DOMAINS:
        if blocked in domain:
            return 12

    if domain in TRUSTED_DOMAINS:
        return TRUSTED_DOMAINS[domain]

    for trusted, score in TRUSTED_DOMAINS.items():
        if trusted.islower() and domain.endswith("." + trusted):
            return score - 5

    base_score = 50
    if domain.endswith(".gov"):
        base_score = 82
    elif domain.endswith(".edu"):
        base_score = 75
    elif domain.endswith(".org"):
        base_score += 5

    return base_score
