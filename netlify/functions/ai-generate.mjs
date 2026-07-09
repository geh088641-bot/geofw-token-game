const providers = {
  deepseek: {
    key: process.env.DEEPSEEK_API_KEY,
    baseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
    model: process.env.DEEPSEEK_MODEL || "deepseek-v4-flash",
    label: "DeepSeek",
  },
  kimi: {
    key: process.env.MOONSHOT_API_KEY || process.env.KIMI_API_KEY,
    baseUrl:
      process.env.MOONSHOT_BASE_URL ||
      process.env.KIMI_BASE_URL ||
      "https://api.moonshot.cn/v1",
    model: process.env.MOONSHOT_MODEL || process.env.KIMI_MODEL || "kimi-k2.6",
    label: "Kimi",
  },
  doubao: {
    key: process.env.ARK_API_KEY || process.env.DOUBAO_API_KEY,
    baseUrl:
      process.env.ARK_BASE_URL ||
      process.env.DOUBAO_BASE_URL ||
      "https://ark.cn-beijing.volces.com/api/v3",
    model: process.env.ARK_MODEL || process.env.DOUBAO_MODEL || "doubao-seed-1-6-250615",
    label: "豆包",
  },
};

export default async (request) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await request.json();
    const providerKey = body.provider;
    const provider = providers[providerKey];

    if (!provider) {
      return json({ error: "不支持的 AI 服务商。" }, 400);
    }

    if (!provider.key) {
      return json({ error: `${provider.label} API Key 未配置。` }, 503);
    }

    const prompt = buildPrompt(body.task, body.input, body.fallbackPrompt);
    const response = await fetch(`${provider.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${provider.key}`,
      },
      body: JSON.stringify({
        model: provider.model,
        temperature: 0.4,
        messages: [
          {
            role: "system",
            content:
              "你是新能源项目资料助手，擅长光伏、风电、储能、电站运维、EPC工程资料。请输出中文、正式、可复制归档的内容，不要编造政策文号。",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return json(
        {
          error:
            data?.error?.message ||
            `${provider.label} 生成失败，请检查模型、额度或 API 配置。`,
        },
        response.status,
      );
    }

    const text = data?.choices?.[0]?.message?.content?.trim();

    if (!text) {
      return json({ error: `${provider.label} 未返回有效内容。` }, 502);
    }

    return json({ text, provider: providerKey });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "AI 生成异常。" }, 500);
  }
};

function buildPrompt(task, input, fallbackPrompt) {
  return [
    `任务：${task || "生成新能源项目资料"}`,
    "",
    "输入信息：",
    JSON.stringify(input || {}, null, 2),
    "",
    "输出要求：",
    fallbackPrompt || "请生成正式、结构清晰、可直接复制使用的中文资料。",
  ].join("\n");
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
