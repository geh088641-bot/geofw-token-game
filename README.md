# GEO Auditor

中国大模型生态下的 GEO（生成式引擎优化）自动化跑分原型。

这个项目先解决早期最重要的闭环：

1. 批量向多个模型/渠道发送行业问题。
2. 保存模型回答原文，保证可复核。
3. 分析品牌提及率、推荐排名、竞品 SOV、情感倾向、引用链接来源。
4. 生成 JSON、CSV、Markdown 报告，方便销售诊断和交付。

## 快速开始

```bash
python3 -m geo_auditor run examples/geo_config.json --out runs/demo --dry-run
```

输出文件：

- `responses.jsonl`: 每次模型回答原文。
- `analysis.json`: 结构化分析结果。
- `summary.csv`: 每个模型、每个问题的指标表。
- `report.md`: 可直接发给客户看的诊断报告草稿。

## 配置说明

见 `examples/geo_config.json`。

核心字段：

- `target_brand`: 客户品牌。
- `competitor_brands`: 竞品品牌列表。
- `prompts`: 用户可能问 AI 的问题矩阵。
- `providers`: 模型供应商配置。

`providers[].type` 目前支持：

- `mock`: 本地假数据，用于演示和测试。
- `file`: 从已有 JSONL 回放回答，适合人工导出的豆包/Kimi/元宝结果。
- `openai_compatible`: 调用兼容 OpenAI Chat Completions 的接口，适合接入部分国产模型 API 网关。

## 接真实模型 API

推荐把密钥写到本地 `.env`，不要写进 JSON 配置或报告文件：

```bash
cp .env.example .env
```

然后填写：

```bash
DEEPSEEK_API_KEY=你的 DeepSeek key
MOONSHOT_API_KEY=你的 Kimi key
ARK_API_KEY=你的火山方舟 key
```

示例：

```json
{
  "id": "deepseek",
  "type": "openai_compatible",
  "endpoint": "https://api.deepseek.com/chat/completions",
  "model": "deepseek-chat",
  "api_key_env": "DEEPSEEK_API_KEY"
}
```

运行：

```bash
python3 -m geo_auditor run examples/geo_config_real_apis.json --out runs/real_api
```

## 浏览器自动化路线

豆包、Kimi、文心、腾讯元宝等 Web 端经常有登录、验证码、反自动化和产品条款限制。建议优先使用官方 API 或企业授权接口。

如果确实需要浏览器采集，建议把浏览器层做成单独 provider：

- 每个平台一个适配器，显式维护输入框、发送按钮、回答区域 selector。
- 全量保存 HTML 快照和截图，方便追责与复核。
- 控制频率，使用人工登录态，不绕过验证码或付费墙。
- 采集到的回答仍写入 `responses.jsonl`，复用当前分析与报告层。

## 指标口径

- `mentioned`: 回答中是否提到品牌。
- `mention_count`: 品牌出现次数。
- `rank`: 在目标品牌和竞品中，按首次出现顺序得到的推荐位置。
- `share_of_voice`: 当前回答里所有品牌提及次数中，目标品牌占比。
- `sentiment`: 基于中文正负词典和上下文窗口的粗粒度情感判断。
- `citations`: 回答中出现的 URL 和域名来源。

这些指标适合早期 MVP 和销售诊断。正式交付时建议叠加人工抽检、行业词表、NER、引用来源可信度分级和跨时间趋势。

## AI 求职作战台

网站同时提供 AI 求职 MVP：

- `/career`：岗位评分、简历草稿与本地求职看板。
- `/privacy`：隐私说明。
- `/terms`：用户协议。

本地预览：

```bash
python3 -m http.server 4173 --directory site
```

本地静态服务器不读取 Netlify 重写规则，请访问
`http://localhost:4173/career.html`。部署到 Netlify 后使用 `/career`。

真实 AI 接口位于 `netlify/functions/evaluate-job.mjs`，前端通过
`site/js/evaluator.js` 中的 `evaluateJobWithAI(input)` 请求
`POST /api/jobs/evaluate`。生产环境需要在 Netlify 配置：

```bash
DEEPSEEK_API_KEY=你的密钥
DEEPSEEK_MODEL=deepseek-v4-flash
```

密钥只能保存在 Netlify 环境变量或本地 `.env`，不要写入前端文件。
接口包含字段长度校验、每 IP 每分钟 5 次限频、45 秒超时和结构化
JSON 校验。用户必须明确同意 AI 数据处理后才能提交。
