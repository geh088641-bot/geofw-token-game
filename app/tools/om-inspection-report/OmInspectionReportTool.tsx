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
  generateInspectionReport,
  type InspectionReportInput,
} from "@/lib/generators";

const initialInput: InspectionReportInput = {
  stationType: "光伏电站",
  date: "",
  equipmentStatus: "",
  issues: "",
  suggestions: "",
};

export function OmInspectionReportTool() {
  const [input, setInput] = useState(initialInput);
  const [provider, setProvider] = useState<AiProvider>("local");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const update = (key: keyof InspectionReportInput, value: string) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  const handleGenerate = async () => {
    setError("");
    setIsGenerating(true);

    try {
      if (provider === "local") {
        const output = await aiGenerate(input, generateInspectionReport);
        setResult(output);
      } else {
        const output = await generateWithRemoteAi({
          provider,
          task: "生成电站正式运维巡检报告",
          input,
          fallbackPrompt:
            "请输出正式巡检报告，包含电站类型、巡检日期、设备运行状态、发现问题、整改建议、责任闭环和巡检结论。",
        });
        setResult(output);
      }
    } catch (remoteError) {
      const output = await aiGenerate(input, generateInspectionReport);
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
        eyebrow="O&M Report"
        title="电站运维巡检报告生成器"
        description="输入电站类型和巡检记录，生成正式运维巡检报告，便于缺陷闭环和归档。"
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[8px] border border-line bg-white p-6 shadow-sm">
          <div className="grid gap-5">
            <AiProviderSelect value={provider} onChange={setProvider} />
            <Field label="电站类型">
              <select
                className={inputClass}
                value={input.stationType}
                onChange={(event) => update("stationType", event.target.value)}
              >
                {["光伏电站", "风电场", "储能电站"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="巡检日期">
              <input
                className={inputClass}
                type="date"
                value={input.date}
                onChange={(event) => update("date", event.target.value)}
              />
            </Field>
            <Field label="设备状态">
              <textarea
                className={inputClass}
                rows={4}
                value={input.equipmentStatus}
                onChange={(event) => update("equipmentStatus", event.target.value)}
                placeholder="例如：主要设备运行正常，逆变器无告警"
              />
            </Field>
            <Field label="发现问题">
              <textarea
                className={inputClass}
                rows={4}
                value={input.issues}
                onChange={(event) => update("issues", event.target.value)}
                placeholder="例如：2 号方阵部分组件积灰，箱变门锁松动"
              />
            </Field>
            <Field label="整改建议">
              <textarea
                className={inputClass}
                rows={4}
                value={input.suggestions}
                onChange={(event) => update("suggestions", event.target.value)}
                placeholder="例如：安排清洗复查，箱变门锁本周内加固"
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
            {isGenerating ? "生成中..." : "生成巡检报告"}
          </button>
          {error ? (
            <p className="mt-4 rounded-[8px] border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              {error}
            </p>
          ) : null}
        </section>

        <ResultPanel
          title="正式巡检报告"
          copyText={result}
          downloadText={result}
          downloadFilename="om-inspection-report.md"
        >
          {result ? (
            <pre className="whitespace-pre-wrap rounded-[8px] bg-mist p-5 text-sm leading-7 text-ink">
              {result}
            </pre>
          ) : (
            <div className="rounded-[8px] bg-mist p-6 text-slate-600">
              填写左侧内容后生成巡检报告。
            </div>
          )}
        </ResultPanel>
      </div>
    </main>
  );
}
