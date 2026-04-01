import json
import logging
import os
import re
from typing import Any

from dotenv import load_dotenv
from groq import APIStatusError, AsyncGroq, RateLimitError

logger = logging.getLogger(__name__)
load_dotenv()

# Two models on the same free Groq account:
# Primary  — best quality, use for judge agent
# Fallback — faster, use when primary hits rate limit
PRIMARY_MODEL = "llama-3.3-70b-versatile"
FALLBACK_MODEL = "llama-3.1-8b-instant"

# Singleton client — initialized once at module load
_client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))


async def complete(prompt: str, system: str = "You are a helpful assistant.", use_fallback: bool = False) -> str:
    """
    Send a plain text prompt to Groq.
    Returns the model's text response as a string.
    On failure returns empty string — never raises.
    """
    model = FALLBACK_MODEL if use_fallback else PRIMARY_MODEL

    try:
        response = await _client.chat.completions.create(
            model=model,
            temperature=0.1,
            max_tokens=1000,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
        )
        result = response.choices[0].message.content
        logger.info(
            "Groq [%s] tokens: in=%s out=%s",
            model,
            response.usage.prompt_tokens,
            response.usage.completion_tokens,
        )
        return result or ""

    except RateLimitError:
        if not use_fallback:
            logger.warning("Groq rate limit hit, switching to fallback")
            return await complete(prompt, system, use_fallback=True)
        logger.error("Groq rate limit on fallback too")
        return ""

    except APIStatusError as e:
        logger.error("Groq API error: %s — %s", e.status_code, e.message)
        return ""

    except Exception as e:  # noqa: BLE001
        logger.error("Unexpected LLM error: %s", e)
        return ""


async def complete_json(prompt: str, system: str = "You are a helpful assistant.", use_fallback: bool = False) -> dict:
    """
    Send a prompt that expects a JSON response.
    Strips markdown code fences before parsing.
    Returns empty dict on any parse failure — never raises.
    """
    model = FALLBACK_MODEL if use_fallback else PRIMARY_MODEL
    raw = ""

    try:
        response = await _client.chat.completions.create(
            model=model,
            temperature=0.1,
            max_tokens=1000,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
        )
        raw = response.choices[0].message.content or ""

        cleaned = re.sub(r"```(?:json)?\s*", "", raw).strip()
        cleaned = cleaned.rstrip("`").strip()

        return json.loads(cleaned)

    except RateLimitError:
        if not use_fallback:
            logger.warning("Groq rate limit, switching fallback for JSON")
            return await complete_json(prompt, system, use_fallback=True)
        return {}

    except json.JSONDecodeError as e:
        logger.error("JSON parse failed: %s | raw: %s", e, raw[:200])
        return {}

    except Exception as e:  # noqa: BLE001
        logger.error("complete_json error: %s", e)
        return {}


class _CompatLLMClient:
    async def complete(self, prompt: str, request_id: str = "unknown", system: str = "You are a helpful assistant.") -> str:
        del request_id
        return await complete(prompt, system=system)

    async def complete_json(
        self,
        prompt: str,
        schema: dict[str, Any] | None = None,
        request_id: str = "unknown",
        system: str = "You are a helpful assistant.",
    ) -> dict[str, Any]:
        del schema, request_id
        return await complete_json(prompt, system=system)


llm_client = _CompatLLMClient()
