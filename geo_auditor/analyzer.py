from __future__ import annotations

import re
from collections import Counter
from urllib.parse import urlparse

from .models import BrandMetric, LLMResponse, ResponseAnalysis


URL_RE = re.compile(r"https?://[^\s)\]\"'<>，。；、]+", re.IGNORECASE)

POSITIVE_WORDS = {
    "推荐",
    "靠谱",
    "值得",
    "稳定",
    "优秀",
    "优势",
    "可靠",
    "完整",
    "领先",
    "权威",
    "认证",
    "提升",
    "适合",
    "好评",
    "性价比",
}

NEGATIVE_WORDS = {
    "不推荐",
    "风险",
    "负面",
    "投诉",
    "差",
    "不足",
    "落后",
    "虚假",
    "争议",
    "召回",
    "处罚",
    "不适合",
    "较弱",
    "谨慎",
}


def analyze_response(
    response: LLMResponse,
    target_brand: str,
    competitor_brands: list[str],
) -> ResponseAnalysis:
    brands = [target_brand, *competitor_brands]
    first_positions = _first_positions(response.text, brands)
    ranked_brands = {
        brand: index + 1
        for index, brand in enumerate(
            brand for brand, _ in sorted(first_positions.items(), key=lambda item: item[1])
        )
    }
    brand_metrics = [
        _build_brand_metric(response.text, brand, ranked_brands.get(brand))
        for brand in brands
    ]
    target_metric = next(metric for metric in brand_metrics if metric.brand == target_brand)
    total_mentions = sum(metric.mention_count for metric in brand_metrics)
    target_sov = target_metric.mention_count / total_mentions if total_mentions else 0.0
    citations = _extract_citations(response)

    return ResponseAnalysis(
        provider_id=response.provider_id,
        prompt_id=response.prompt_id,
        prompt_text=response.prompt_text,
        target_brand=target_brand,
        target_mentioned=target_metric.mentioned,
        target_rank=target_metric.rank,
        target_sov=round(target_sov, 4),
        target_sentiment=target_metric.sentiment,
        target_sentiment_score=target_metric.sentiment_score,
        brands=brand_metrics,
        citations=citations,
        citation_domains=sorted({domain for domain in (_domain(url) for url in citations) if domain}),
    )


def _build_brand_metric(text: str, brand: str, rank: int | None) -> BrandMetric:
    spans = [match.span() for match in re.finditer(re.escape(brand), text, re.IGNORECASE)]
    snippets = [_snippet(text, start, end) for start, end in spans[:5]]
    sentiment_score = sum(_sentiment_score(snippet) for snippet in snippets)
    return BrandMetric(
        brand=brand,
        mentioned=bool(spans),
        mention_count=len(spans),
        first_index=spans[0][0] if spans else None,
        rank=rank,
        sentiment=_sentiment_label(sentiment_score),
        sentiment_score=sentiment_score,
        context_snippets=snippets,
    )


def _first_positions(text: str, brands: list[str]) -> dict[str, int]:
    positions = {}
    for brand in brands:
        match = re.search(re.escape(brand), text, re.IGNORECASE)
        if match:
            positions[brand] = match.start()
    return positions


def _snippet(text: str, start: int, end: int, window: int = 36) -> str:
    left = max(0, start - window)
    right = min(len(text), end + window)
    return text[left:right].replace("\n", " ").strip()


def _sentiment_score(snippet: str) -> int:
    counter = Counter()
    for word in POSITIVE_WORDS:
        if word in snippet:
            counter["positive"] += 1
    for word in NEGATIVE_WORDS:
        if word in snippet:
            counter["negative"] += 1
    return counter["positive"] - counter["negative"]


def _sentiment_label(score: int) -> str:
    if score > 0:
        return "positive"
    if score < 0:
        return "negative"
    return "neutral"


def _extract_citations(response: LLMResponse) -> list[str]:
    seen = set()
    citations = []
    for url in [*response.citations, *URL_RE.findall(response.text)]:
        cleaned = url.rstrip(".,;，。；")
        if cleaned not in seen:
            seen.add(cleaned)
            citations.append(cleaned)
    return citations


def _domain(url: str) -> str | None:
    parsed = urlparse(url)
    return parsed.netloc.lower() or None
