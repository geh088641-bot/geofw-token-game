from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class Prompt:
    id: str
    text: str
    segment: str = "default"


@dataclass(frozen=True)
class ProviderConfig:
    id: str
    type: str
    endpoint: str | None = None
    model: str | None = None
    api_key_env: str | None = None
    file_path: str | None = None
    timeout_seconds: int = 60
    extra: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class AuditConfig:
    project_name: str
    target_brand: str
    competitor_brands: list[str]
    prompts: list[Prompt]
    providers: list[ProviderConfig]


@dataclass
class LLMResponse:
    provider_id: str
    prompt_id: str
    prompt_text: str
    text: str
    citations: list[str] = field(default_factory=list)
    raw: dict[str, Any] = field(default_factory=dict)


@dataclass
class BrandMetric:
    brand: str
    mentioned: bool
    mention_count: int
    first_index: int | None
    rank: int | None
    sentiment: str
    sentiment_score: int
    context_snippets: list[str]


@dataclass
class ResponseAnalysis:
    provider_id: str
    prompt_id: str
    prompt_text: str
    target_brand: str
    target_mentioned: bool
    target_rank: int | None
    target_sov: float
    target_sentiment: str
    target_sentiment_score: int
    brands: list[BrandMetric]
    citations: list[str]
    citation_domains: list[str]
