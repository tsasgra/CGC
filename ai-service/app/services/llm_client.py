"""LLM Client with Gemini Flash Structured JSON Schema, retry, key rotation, and fallbacks.

Features:
- Enforces Pydantic Structured JSON output via `google-genai` (`response_mime_type="application/json"` + `response_schema`).
- Automatic API key rotation across `GEMINI_API_KEYS` and fallback model (`GEMINI_FALLBACK_MODEL`) on HTTP 429 rate limits.
- Optional OpenAI-compatible fallback provider (e.g., Groq) when Gemini keys are exhausted.
- Tenacity exponential-backoff retries on transient parse / network errors.
- Clean `is_configured()` probe for `/ai/rag/health`.
"""

from __future__ import annotations

import itertools
import json
import logging
import re
from typing import Any, Callable, List, Optional, Type, TypeVar

import httpx
from pydantic import BaseModel
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential

from app.config import get_settings

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)


class LLMTransientError(RuntimeError):
    """Retryable LLM error (429, timeout, invalid JSON)."""


class LLMQuotaError(LLMTransientError):
    """Raised when Gemini hits rate limit 429 across all keys."""


class LLMUnavailableError(RuntimeError):
    """Raised when no LLM provider is configured and offline fallback is disabled."""


def _strip_json_fences(text: str) -> str:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


class LLMClient:
    """Unified async/sync wrapper around Gemini Flash + fallback providers."""

    def __init__(self) -> None:
        self._settings = get_settings()
        self._key_cycle = itertools.cycle(self._settings.gemini_key_pool) if self._settings.gemini_key_pool else None

    @property
    def is_gemini_configured(self) -> bool:
        return len(self._settings.gemini_key_pool) > 0

    @property
    def is_fallback_llm_configured(self) -> bool:
        return bool(self._settings.fallback_llm_api_key.strip())

    @property
    def is_ready(self) -> bool:
        return self.is_gemini_configured or self.is_fallback_llm_configured

    def _next_gemini_keys(self) -> List[str]:
        pool = self._settings.gemini_key_pool
        if not pool:
            return []
        if self._key_cycle is None:
            self._key_cycle = itertools.cycle(pool)
        first = next(self._key_cycle)
        idx = pool.index(first)
        return pool[idx:] + pool[:idx]

    def _call_gemini_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_instruction: Optional[str] = None,
        temperature: float = 0.2,
    ) -> T:
        from google import genai
        from google.genai import types

        keys = self._next_gemini_keys()
        models = [self._settings.gemini_model]
        if (
            self._settings.gemini_fallback_model
            and self._settings.gemini_fallback_model != self._settings.gemini_model
        ):
            models.append(self._settings.gemini_fallback_model)

        last_err: Optional[Exception] = None
        saw_rate_limit = False

        for model_name in models:
            for api_key in keys:
                try:
                    client = genai.Client(api_key=api_key)
                    config = types.GenerateContentConfig(
                        temperature=temperature,
                        response_mime_type="application/json",
                        response_schema=response_model,
                        system_instruction=system_instruction,
                    )
                    resp = client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=config,
                    )
                    raw_text = getattr(resp, "text", None) or ""
                    if not raw_text and getattr(resp, "parsed", None) is not None:
                        if isinstance(resp.parsed, response_model):
                            return resp.parsed
                        return response_model.model_validate(resp.parsed)
                    parsed_dict = json.loads(_strip_json_fences(raw_text))
                    return response_model.model_validate(parsed_dict)
                except Exception as exc:
                    msg = str(exc).lower()
                    last_err = exc
                    if "429" in msg or "quota" in msg or "resource_exhausted" in msg or "rate" in msg:
                        saw_rate_limit = True
                        logger.warning("Gemini 429/quota hit on model=%s; rotating key/model.", model_name)
                        continue
                    logger.warning("Gemini structured call failed on model=%s: %s", model_name, exc)
                    raise LLMTransientError(str(exc)) from exc

        if saw_rate_limit:
            raise LLMQuotaError(f"All Gemini keys/models rate-limited: {last_err}")
        raise LLMTransientError(f"Gemini structured call failed: {last_err}")

    def _call_openai_compat_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_instruction: Optional[str] = None,
        temperature: float = 0.2,
    ) -> T:
        schema_json = json.dumps(response_model.model_json_schema(), ensure_ascii=False)
        sys_msg = (
            f"{system_instruction or 'You are a precise JSON generator.'}\n"
            f"Return ONLY valid JSON conforming strictly to this JSON Schema:\n{schema_json}"
        )
        headers = {
            "Authorization": f"Bearer {self._settings.fallback_llm_api_key}",
            "Content-Type": "application/json",
        }
        body = {
            "model": self._settings.fallback_llm_model,
            "temperature": temperature,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": sys_msg},
                {"role": "user", "content": prompt},
            ],
        }
        url = f"{self._settings.fallback_llm_base_url.rstrip('/')}/chat/completions"
        with httpx.Client(timeout=45.0) as client:
            resp = client.post(url, headers=headers, json=body)
            if resp.status_code == 429:
                raise LLMQuotaError("Fallback LLM returned 429 rate limit.")
            resp.raise_for_status()
            content = resp.json()["choices"][0]["message"]["content"]
            parsed = json.loads(_strip_json_fences(content))
            return response_model.model_validate(parsed)

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=0.8, min=0.5, max=6.0),
        retry=retry_if_exception_type(LLMTransientError),
        reraise=True,
    )
    def _generate_with_retry(
        self,
        prompt: str,
        response_model: Type[T],
        system_instruction: Optional[str] = None,
        temperature: float = 0.2,
    ) -> T:
        if self.is_gemini_configured:
            try:
                return self._call_gemini_structured(
                    prompt=prompt,
                    response_model=response_model,
                    system_instruction=system_instruction,
                    temperature=temperature,
                )
            except LLMQuotaError:
                if self.is_fallback_llm_configured:
                    logger.info("Switching to fallback LLM provider due to Gemini 429.")
                    return self._call_openai_compat_structured(
                        prompt=prompt,
                        response_model=response_model,
                        system_instruction=system_instruction,
                        temperature=temperature,
                    )
                raise

        if self.is_fallback_llm_configured:
            return self._call_openai_compat_structured(
                prompt=prompt,
                response_model=response_model,
                system_instruction=system_instruction,
                temperature=temperature,
            )

        raise LLMUnavailableError("No Gemini or fallback LLM API key configured.")

    def generate_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_instruction: Optional[str] = None,
        temperature: float = 0.2,
        fallback_fn: Optional[Callable[[], T]] = None,
    ) -> T:
        """Executes structured JSON generation with automatic fallback when offline/unconfigured."""
        if not self.is_ready:
            if self._settings.allow_offline_fallback and fallback_fn is not None:
                return fallback_fn()
            raise LLMUnavailableError("GEMINI_API_KEY is not configured.")

        try:
            return self._generate_with_retry(
                prompt=prompt,
                response_model=response_model,
                system_instruction=system_instruction,
                temperature=temperature,
            )
        except Exception as exc:
            logger.error("LLM structured generation failed after retries: %s", exc)
            if self._settings.allow_offline_fallback and fallback_fn is not None:
                logger.info("Using deterministic fallback for %s.", response_model.__name__)
                return fallback_fn()
            raise

    def ocr_image_to_markdown_latex(
        self,
        image_bytes: bytes,
        mime_type: str = "image/png",
        file_name: str = "slide.png",
    ) -> str:
        """Extracts text and LaTeX math formulas from an uploaded image using Gemini Vision."""
        if not self.is_gemini_configured:
            return (
                f"### Nội dung trích xuất từ ảnh `{file_name}`\n"
                "(Chưa cấu hình GEMINI_API_KEY để OCR ảnh bằng Gemini Vision.)"
            )

        from google import genai
        from google.genai import types

        prompt = (
            "Hãy OCR chính xác toàn bộ nội dung tiếng Việt và công thức toán học trong hình ảnh này "
            "thành Markdown + LaTeX tương thích KaTeX (`$...$` inline, `$$...$$` block). "
            "Giữ nguyên cấu trúc tiêu đề, định lý, công thức và ví dụ."
        )
        for api_key in self._next_gemini_keys():
            try:
                client = genai.Client(api_key=api_key)
                resp = client.models.generate_content(
                    model=self._settings.gemini_model,
                    contents=[
                        types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                        prompt,
                    ],
                )
                text = getattr(resp, "text", None)
                if text:
                    return text.strip()
            except Exception as exc:
                logger.warning("Gemini Vision OCR failed on key rotation: %s", exc)
        return f"### Nội dung ảnh `{file_name}`\n(Không thể OCR ảnh tại thời điểm này.)"

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """Generates 768-dim embeddings via Gemini Embedding API (falls back to deterministic vectors offline)."""
        if not texts:
            return []
        dim = self._settings.embedding_dimension

        if self.is_gemini_configured:
            from google import genai
            from google.genai import types

            for api_key in self._next_gemini_keys():
                try:
                    client = genai.Client(api_key=api_key)
                    vectors: List[List[float]] = []
                    # Batch in chunks of 32 for reliability
                    for start in range(0, len(texts), 32):
                        batch = texts[start : start + 32]
                        res = client.models.embed_content(
                            model=self._settings.gemini_embedding_model,
                            contents=batch,
                            config=types.EmbedContentConfig(output_dimensionality=dim),
                        )
                        for emb in res.embeddings:
                            vals = list(emb.values)
                            if len(vals) > dim:
                                vals = vals[:dim]
                            elif len(vals) < dim:
                                vals = vals + [0.0] * (dim - len(vals))
                            vectors.append(vals)
                    return vectors
                except Exception as exc:
                    logger.warning("Gemini embedding call failed, rotating key: %s", exc)

        # Deterministic hashed bag-of-words projection (cosine-meaningful for local dev & tests!)
        return [deterministic_embedding(t, dim=dim) for t in texts]


def deterministic_embedding(text: str, dim: int = 768) -> List[float]:
    """Creates a normalized deterministic 768-dim feature-hashed embedding for offline RAG tests."""
    import hashlib
    import math

    vec = [0.0] * dim
    tokens = re.findall(r"[a-zA-ZÀ-ỹ0-9_]+", (text or "").lower())
    if not tokens:
        return vec

    # Include unigrams and bigrams for better semantic overlap in offline mode
    ngrams = list(tokens) + [f"{tokens[i]}_{tokens[i+1]}" for i in range(len(tokens) - 1)]
    for tok in ngrams:
        digest = hashlib.sha256(tok.encode("utf-8")).digest()
        idx = int.from_bytes(digest[:4], "little") % dim
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign

    norm = math.sqrt(sum(v * v for v in vec))
    if norm > 0:
        vec = [v / norm for v in vec]
    return vec


_llm_client: Optional[LLMClient] = None


def get_llm_client() -> LLMClient:
    global _llm_client
    if _llm_client is None:
        _llm_client = LLMClient()
    return _llm_client
