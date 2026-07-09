from __future__ import annotations

import json
from dataclasses import asdict
from pathlib import Path

from .analyzer import analyze_response
from .models import AuditConfig, LLMResponse, ResponseAnalysis
from .providers import MockProvider, build_provider


def run_audit(config: AuditConfig, out_dir: str | Path, dry_run: bool = False) -> list[ResponseAnalysis]:
    return run_audit_for_providers(
        config,
        out_dir,
        dry_run=dry_run,
        provider_ids=None,
        continue_on_error=False,
    )


def run_audit_for_providers(
    config: AuditConfig,
    out_dir: str | Path,
    dry_run: bool = False,
    provider_ids: set[str] | None = None,
    continue_on_error: bool = False,
) -> list[ResponseAnalysis]:
    output = Path(out_dir)
    output.mkdir(parents=True, exist_ok=True)

    responses: list[LLMResponse] = []
    analyses: list[ResponseAnalysis] = []
    errors: list[dict[str, str]] = []

    for provider_config in config.providers:
        if provider_ids is not None and provider_config.id not in provider_ids:
            continue
        provider = MockProvider(provider_config) if dry_run else build_provider(provider_config)
        for prompt in config.prompts:
            print(f"Running provider={provider_config.id} prompt={prompt.id}", flush=True)
            try:
                response = provider.generate(prompt, config.target_brand, config.competitor_brands)
            except Exception as exc:
                if not continue_on_error:
                    raise
                message = str(exc)
                print(f"Failed provider={provider_config.id} prompt={prompt.id}: {message}", flush=True)
                errors.append(
                    {
                        "provider_id": provider_config.id,
                        "prompt_id": prompt.id,
                        "error": message,
                    }
                )
                continue
            responses.append(response)
            analyses.append(
                analyze_response(response, config.target_brand, config.competitor_brands)
            )

    _write_jsonl(output / "responses.jsonl", [asdict(item) for item in responses])
    _write_json(output / "analysis.json", [asdict(item) for item in analyses])
    _write_json(output / "errors.json", errors)
    return analyses


def _write_json(path: Path, data: object) -> None:
    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def _write_jsonl(path: Path, records: list[dict]) -> None:
    with path.open("w", encoding="utf-8") as handle:
        for record in records:
            handle.write(json.dumps(record, ensure_ascii=False) + "\n")
