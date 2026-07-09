"use client";

import { useState } from "react";
import { Wand2 } from "lucide-react";
import { AiProviderSelect, type AiProvider } from "@/components/AiProviderSelect";
import { Field, inputClass } from "@/components/FormControls";
import { ResultPanel } from "@/components/ResultPanel";
import { SectionHeader } from "@/components/SectionHeader";
import { generateWithRemoteAi } from "@/lib/clientAi";
import {
  aiGenerate,
  generateDailyReport,
  type DailyReportInput,
} from "@/lib/generators";

const initialInput: DailyReportInput = {
  date: "",
  weather: "",
  workContent: "",
  resources: "",
  issues: "",
  tomorrowPlan: "",
};

export function ConstructionDailyReportTool() {
  const [input, setInput] = useState(initialInput);
  const [provider, setProvider] = useState<AiProvider>("local");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const update = (key: keyof DailyReportInput, value: string) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  const handleGenerate = async () => {
    setError("");
    setIsGenerating(true);

    try {
      if (provider === "local") {
        const output = await aiGenerate(input, generateDailyReport);
        setResult(output);
      } else {
        const output = await generateWithRemoteAi({
          provider,
          task: "生成新能源项目正式施工日志",
          input,
          fallbackPrompt:
            "请输出一份正式施工日志，包含日期、天气、今日施工内容、人员机械情况、质量安全情况、现场问题、明日计划、记录人和项目负责人签字栏。",
        });
        setResult(output);
      }
    } catch (remoteError) {
      const output = await aiGenerate(input, generateDailyReport);
      setResult(output);
      setError(
        remoteError instanceof Error
          ? `${remoteError.message} 已自动回退为本地规则生成。`
          : "AI 生成失败，已自动回退为本地规则生成。",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader
        eyebrow="Daily Report"
        title="施工日志生成器"
        description="输入现场施工信息，生成格式清晰、可直接整理归档的正式施工日志。"
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[8px] border border-line bg-white p-6 shadow-sm">
          <div className="grid gap-5">
            <AiProviderSelect value={provider} onChange={setProvider} />
            <Field label="日期">
              <input
                className={inputClass}
                type="date"
                value={input.date}
                onChange={(event) => update("date", event.target.value)}
              />
            </Field>
            <Field label="天气">
              <input
                className={inputClass}
                value={input.weather}
                onChange={(event) => update("weather", event.target.value)}
                placeholder="例如：晴，12-22℃，微风"
              />
            </Field>
            <Field label="今日施工内容">
              <textarea
                className={inputClass}
                rows={4}
                value={input.workContent}
                onChange={(event) => update("workContent", event.target.value)}
                placeholder="例如：完成支架安装、组件铺设、电缆敷设"
              />
            </Field>
            <Field label="人员机械情况">
              <textarea
                className={inputClass}
                rows={3}
                value={input.resources}
                onChange={(event) => update("resources", event.target.value)}
                placeholder="例如：施工人员 18 人，吊车 1 台，叉车 1 台"
              />
            </Field>
            <Field label="现场问题">
              <textarea
                className={inputClass}
                rows={3}
                value={input.issues}
                onChange={(event) => update("issues", event.target.value)}
                placeholder="例如：部分材料到货延迟，需协调补供"
              />
            </Field>
            <Field label="明日计划">
              <textarea
                className={inputClass}
                rows={3}
                value={input.tomorrowPlan}
                onChange={(event) => update("tomorrowPlan", event.target.value)}
                placeholder="例如：继续组件安装，完成直流侧接线"
              />
            </Field>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-black"
          >
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            {isGenerating ? "生成中..." : "生成施工日志"}
          </button>
          {error ? (
            <p className="mt-4 rounded-[8px] border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              {error}
            </p>
          ) : null}
        </section>

        <ResultPanel
          title="正式施工日志"
          copyText={result}
          downloadText={result}
          downloadFilename="construction-daily-report.md"
        >
          {result ? (
            <pre className="whitespace-pre-wrap rounded-[8px] bg-mist p-5 text-sm leading-7 text-ink">
              {result}
            </pre>
          ) : (
            <div className="rounded-[8px] bg-mist p-6 text-slate-600">
              填写左侧内容后生成施工日志。
            </div>
          )}
        </ResultPanel>
      </div>
    </main>
  );
}
