import type { AiProvider } from "@/components/AiProviderSelect";

type AiRequest = {
  provider: Exclude<AiProvider, "local">;
  task: string;
  input: unknown;
  fallbackPrompt: string;
};

export async function generateWithRemoteAi(request: AiRequest) {
  const response = await fetch("/.netlify/functions/ai-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  const data = (await response.json()) as { text?: string; error?: string };

  if (!response.ok || !data.text) {
    throw new Error(data.error || "AI 生成失败，请稍后重试。");
  }

  return data.text;
}
