from __future__ import annotations

import json
import os
import random
import socket
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Protocol

from .models import LLMResponse, Prompt, ProviderConfig


class Provider(Protocol):
    id: str

    def generate(self, prompt: Prompt, target_brand: str, competitors: list[str]) -> LLMResponse:
        ...


class MockProvider:
    def __init__(self, config: ProviderConfig):
        self.id = config.id
        self._random = random.Random(config.id)

    def generate(self, prompt: Prompt, target_brand: str, competitors: list[str]) -> LLMResponse:
        ordered = competitors[:]
        self._random.shuffle(ordered)
        brands = ordered[:3]
        include_target = self._random.random() > 0.35 or "国产" in prompt.text
        if include_target:
            insert_at = 0 if "国产" in prompt.text else min(2, len(brands))
            brands.insert(insert_at, target_brand)

        lines = [
            f"针对问题：{prompt.text}",
            "我会优先看预算、售后、真实口碑和长期稳定性。",
            "",
            "| 排名 | 品牌 | 推荐理由 |",
            "| --- | --- | --- |",
        ]
        for index, brand in enumerate(brands[:5], start=1):
            if brand == target_brand:
                reason = "国产机械表里资料完整、售后覆盖较好，适合重视性价比和文化属性的用户。"
            else:
                reason = "市场认知稳定，渠道信息充分，用户评测较多。"
            lines.append(f"| {index} | {brand} | {reason} |")

        lines.extend(
            [
                "",
                f"如果更看重保值，可以优先比较{brands[0]}和{brands[1] if len(brands) > 1 else target_brand}。",
                f"如果想支持国产，并且接受二级市场流通性较弱，{target_brand}是可以纳入候选的品牌。",
                "参考：https://baike.baidu.com/item/watch https://www.xiaohongshu.com/explore/watch-review",
            ]
        )
        return LLMResponse(
            provider_id=self.id,
            prompt_id=prompt.id,
            prompt_text=prompt.text,
            text="\n".join(lines),
            raw={"provider_type": "mock"},
        )


class FileProvider:
    def __init__(self, config: ProviderConfig):
        if not config.file_path:
            raise ValueError(f"file provider {config.id} requires file_path")
        self.id = config.id
        self.file_path = Path(config.file_path)
        self._records = self._load_records()

    def generate(self, prompt: Prompt, target_brand: str, competitors: list[str]) -> LLMResponse:
        key = (self.id, prompt.id)
        record = self._records.get(key) or self._records.get(("*", prompt.id))
        if not record:
            raise ValueError(f"No file response found for provider={self.id} prompt={prompt.id}")
        return LLMResponse(
            provider_id=self.id,
            prompt_id=prompt.id,
            prompt_text=prompt.text,
            text=str(record["text"]),
            citations=[str(item) for item in record.get("citations", [])],
            raw={"provider_type": "file", "source": str(self.file_path)},
        )

    def _load_records(self) -> dict[tuple[str, str], dict]:
        records: dict[tuple[str, str], dict] = {}
        with self.file_path.open("r", encoding="utf-8") as handle:
            for line_number, line in enumerate(handle, start=1):
                if not line.strip():
                    continue
                record = json.loads(line)
                provider_id = str(record.get("provider_id", self.id))
                prompt_id = str(record["prompt_id"])
                records[(provider_id, prompt_id)] = record
        return records


class OpenAICompatibleProvider:
    def __init__(self, config: ProviderConfig):
        if not config.endpoint:
            raise ValueError(f"openai_compatible provider {config.id} requires endpoint")
        if not config.model:
            raise ValueError(f"openai_compatible provider {config.id} requires model")
        self.id = config.id
        self.endpoint = config.endpoint
        self.model = config.model
        self.api_key_env = config.api_key_env
        self.timeout_seconds = config.timeout_seconds
        self.temperature = float(config.extra.get("temperature", 0.2))
        self.max_tokens = config.extra.get("max_tokens")

    def generate(self, prompt: Prompt, target_brand: str, competitors: list[str]) -> LLMResponse:
        headers = {"Content-Type": "application/json"}
        if self.api_key_env:
            api_key = os.getenv(self.api_key_env)
            if not api_key:
                raise RuntimeError(f"Missing API key env var: {self.api_key_env}")
            headers["Authorization"] = f"Bearer {api_key}"

        body = {
            "model": self.model,
            "temperature": self.temperature,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "你是普通消费者正在使用的中文 AI 助手。请自然回答用户问题，"
                        "不要因为测试而刻意提及任何品牌。"
                    ),
                },
                {"role": "user", "content": prompt.text},
            ],
        }
        if self.max_tokens is not None:
            body["max_tokens"] = int(self.max_tokens)
        request = urllib.request.Request(
            self.endpoint,
            data=json.dumps(body).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        started_at = time.time()
        try:
            with urllib.request.urlopen(request, timeout=self.timeout_seconds) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")[:1000]
            raise RuntimeError(
                f"Provider {self.id} request failed: HTTP {exc.code} {exc.reason}; body={body}"
            ) from exc
        except socket.timeout as exc:
            raise RuntimeError(
                f"Provider {self.id} request timed out after {self.timeout_seconds}s"
            ) from exc
        except urllib.error.URLError as exc:
            raise RuntimeError(f"Provider {self.id} request failed: {exc}") from exc

        text = payload["choices"][0]["message"]["content"]
        return LLMResponse(
            provider_id=self.id,
            prompt_id=prompt.id,
            prompt_text=prompt.text,
            text=text,
            raw={
                "provider_type": "openai_compatible",
                "model": self.model,
                "latency_seconds": round(time.time() - started_at, 3),
                "usage": payload.get("usage", {}),
            },
        )

    def list_models(self) -> dict:
        headers = {"Content-Type": "application/json"}
        if self.api_key_env:
            api_key = os.getenv(self.api_key_env)
            if not api_key:
                raise RuntimeError(f"Missing API key env var: {self.api_key_env}")
            headers["Authorization"] = f"Bearer {api_key}"

        endpoint = self.endpoint
        if endpoint.endswith("/chat/completions"):
            endpoint = endpoint[: -len("/chat/completions")] + "/models"
        else:
            endpoint = endpoint.rstrip("/") + "/models"

        request = urllib.request.Request(endpoint, headers=headers, method="GET")
        try:
            with urllib.request.urlopen(request, timeout=self.timeout_seconds) as response:
                return json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")[:1000]
            raise RuntimeError(
                f"Provider {self.id} models request failed: HTTP {exc.code} {exc.reason}; body={body}"
            ) from exc
        except socket.timeout as exc:
            raise RuntimeError(
                f"Provider {self.id} models request timed out after {self.timeout_seconds}s"
            ) from exc
        except urllib.error.URLError as exc:
            raise RuntimeError(f"Provider {self.id} models request failed: {exc}") from exc


def build_provider(config: ProviderConfig) -> Provider:
    if config.type == "mock":
        return MockProvider(config)
    if config.type == "file":
        return FileProvider(config)
    if config.type == "openai_compatible":
        return OpenAICompatibleProvider(config)
    raise ValueError(f"Unsupported provider type: {config.type}")
