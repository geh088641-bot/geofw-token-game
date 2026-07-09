from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from .models import AuditConfig, Prompt, ProviderConfig


def load_config(path: str | Path) -> AuditConfig:
    config_path = Path(path)
    data = json.loads(config_path.read_text(encoding="utf-8"))
    return parse_config(data, base_dir=config_path.parent)


def parse_config(data: dict[str, Any], base_dir: Path | None = None) -> AuditConfig:
    required = ["project_name", "target_brand", "prompts", "providers"]
    missing = [key for key in required if key not in data]
    if missing:
        raise ValueError(f"Missing required config fields: {', '.join(missing)}")

    prompts = [
        Prompt(
            id=str(item["id"]),
            text=str(item["text"]),
            segment=str(item.get("segment", "default")),
        )
        for item in data["prompts"]
    ]
    providers = [_parse_provider(item, base_dir=base_dir) for item in data["providers"]]
    return AuditConfig(
        project_name=str(data["project_name"]),
        target_brand=str(data["target_brand"]),
        competitor_brands=[str(item) for item in data.get("competitor_brands", [])],
        prompts=prompts,
        providers=providers,
    )


def _parse_provider(data: dict[str, Any], base_dir: Path | None) -> ProviderConfig:
    known = {
        "id",
        "type",
        "endpoint",
        "model",
        "api_key_env",
        "file_path",
        "timeout_seconds",
    }
    file_path = data.get("file_path")
    if file_path and base_dir and not Path(file_path).is_absolute():
        file_path = str(base_dir / file_path)

    return ProviderConfig(
        id=str(data["id"]),
        type=str(data["type"]),
        endpoint=data.get("endpoint"),
        model=data.get("model"),
        api_key_env=data.get("api_key_env"),
        file_path=file_path,
        timeout_seconds=int(data.get("timeout_seconds", 60)),
        extra={key: value for key, value in data.items() if key not in known},
    )
