from __future__ import annotations

import csv
from collections import Counter, defaultdict
from pathlib import Path

from .models import AuditConfig, ResponseAnalysis


def write_reports(config: AuditConfig, analyses: list[ResponseAnalysis], out_dir: str | Path) -> None:
    output = Path(out_dir)
    _write_summary_csv(output / "summary.csv", analyses)
    _write_markdown_report(output / "report.md", config, analyses)


def _write_summary_csv(path: Path, analyses: list[ResponseAnalysis]) -> None:
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "provider_id",
                "prompt_id",
                "target_mentioned",
                "target_rank",
                "target_sov",
                "target_sentiment",
                "target_sentiment_score",
                "citation_domains",
            ],
        )
        writer.writeheader()
        for item in analyses:
            writer.writerow(
                {
                    "provider_id": item.provider_id,
                    "prompt_id": item.prompt_id,
                    "target_mentioned": item.target_mentioned,
                    "target_rank": item.target_rank or "",
                    "target_sov": item.target_sov,
                    "target_sentiment": item.target_sentiment,
                    "target_sentiment_score": item.target_sentiment_score,
                    "citation_domains": ";".join(item.citation_domains),
                }
            )


def _write_markdown_report(
    path: Path,
    config: AuditConfig,
    analyses: list[ResponseAnalysis],
) -> None:
    provider_count = len({item.provider_id for item in analyses})
    prompt_count = len({item.prompt_id for item in analyses})
    mentioned_count = sum(1 for item in analyses if item.target_mentioned)
    mention_rate = mentioned_count / len(analyses) if analyses else 0
    average_sov = sum(item.target_sov for item in analyses) / len(analyses) if analyses else 0

    domain_counter = Counter(domain for item in analyses for domain in item.citation_domains)
    brand_counter: Counter[str] = Counter()
    for item in analyses:
        for brand in item.brands:
            brand_counter[brand.brand] += brand.mention_count

    lines = [
        f"# {config.project_name}",
        "",
        "## 总览",
        "",
        f"- 目标品牌：{config.target_brand}",
        f"- 测试模型/渠道数：{provider_count}",
        f"- Prompt 数：{prompt_count}",
        f"- 总测试次数：{len(analyses)}",
        f"- 目标品牌提及率：{mention_rate:.1%}",
        f"- 目标品牌平均 SOV：{average_sov:.1%}",
        "",
        "## 品牌提及次数",
        "",
        "| 品牌 | 提及次数 |",
        "| --- | ---: |",
    ]
    for brand, count in brand_counter.most_common():
        lines.append(f"| {brand} | {count} |")

    lines.extend(
        [
            "",
            "## 分模型诊断",
            "",
            "| 模型/渠道 | Prompt | 是否提及 | 推荐排名 | SOV | 情感 | 主要引用域名 |",
            "| --- | --- | --- | ---: | ---: | --- | --- |",
        ]
    )
    for item in analyses:
        rank = item.target_rank if item.target_rank is not None else ""
        domains = ", ".join(item.citation_domains[:5])
        lines.append(
            f"| {item.provider_id} | {item.prompt_id} | "
            f"{'是' if item.target_mentioned else '否'} | {rank} | "
            f"{item.target_sov:.1%} | {item.target_sentiment} | {domains} |"
        )

    weak_items = [item for item in analyses if not item.target_mentioned or (item.target_rank or 99) > 3]
    by_prompt: dict[str, int] = defaultdict(int)
    for item in weak_items:
        by_prompt[item.prompt_id] += 1

    lines.extend(["", "## 优先优化方向", ""])
    if by_prompt:
        for prompt_id, count in sorted(by_prompt.items(), key=lambda pair: pair[1], reverse=True):
            lines.append(f"- `{prompt_id}`：{count} 个模型/渠道表现弱，建议补充 FAQ、评测、百科和真实体验内容。")
    else:
        lines.append("- 当前样本中目标品牌均有较好露出，下一步应扩大 Prompt 覆盖和持续监控排名波动。")

    lines.extend(["", "## 高频引用来源", ""])
    if domain_counter:
        for domain, count in domain_counter.most_common(10):
            lines.append(f"- {domain}: {count}")
    else:
        lines.append("- 本轮回答未提取到 URL。")

    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
