from __future__ import annotations

import argparse
import json
from pathlib import Path

from .config import load_config
from .env import load_dotenv
from .pipeline import run_audit_for_providers
from .providers import OpenAICompatibleProvider
from .report import write_reports


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="geo-auditor")
    subparsers = parser.add_subparsers(dest="command", required=True)

    run_parser = subparsers.add_parser("run", help="Run a GEO visibility audit.")
    run_parser.add_argument("config", help="Path to JSON config.")
    run_parser.add_argument("--out", default="runs/latest", help="Output directory.")
    run_parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Use mock responses for every configured provider.",
    )
    run_parser.add_argument(
        "--providers",
        help="Comma-separated provider ids to run, for example: kimi,doubao.",
    )
    run_parser.add_argument(
        "--continue-on-error",
        action="store_true",
        help="Continue running other provider/prompt pairs when one request fails.",
    )

    models_parser = subparsers.add_parser("models", help="List models for a provider.")
    models_parser.add_argument("config", help="Path to JSON config.")
    models_parser.add_argument("provider", help="Provider id to query.")

    args = parser.parse_args(argv)
    if args.command == "run":
        load_dotenv()
        config = load_config(args.config)
        provider_ids = _parse_provider_ids(args.providers)
        analyses = run_audit_for_providers(
            config,
            Path(args.out),
            dry_run=args.dry_run,
            provider_ids=provider_ids,
            continue_on_error=args.continue_on_error,
        )
        write_reports(config, analyses, Path(args.out))
        print(f"Wrote GEO audit outputs to {Path(args.out).resolve()}")
        return 0
    if args.command == "models":
        load_dotenv()
        config = load_config(args.config)
        provider_config = next(
            (item for item in config.providers if item.id == args.provider),
            None,
        )
        if provider_config is None:
            raise SystemExit(f"Unknown provider: {args.provider}")
        if provider_config.type != "openai_compatible":
            raise SystemExit(f"Provider {args.provider} is not openai_compatible")
        payload = OpenAICompatibleProvider(provider_config).list_models()
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0

    parser.error(f"Unknown command: {args.command}")
    return 2


def _parse_provider_ids(value: str | None) -> set[str] | None:
    if not value:
        return None
    return {item.strip() for item in value.split(",") if item.strip()}
