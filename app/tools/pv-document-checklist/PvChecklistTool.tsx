"use client";

import { useState } from "react";
import { Wand2 } from "lucide-react";
import { AiProviderSelect, type AiProvider } from "@/components/AiProviderSelect";
import { ChecklistDownloadList } from "@/components/ChecklistDownloadList";
import { Field, inputClass } from "@/components/FormControls";
import { ResultPanel } from "@/components/ResultPanel";
import { SectionHeader } from "@/components/SectionHeader";
import { generateWithRemoteAi } from "@/lib/clientAi";
import {
  aiGenerate,
  formatChecklistResult,
  generatePvChecklist,
  type PvChecklistInput,
} from "@/lib/generators";

type PvResult = ReturnType<typeof generatePvChecklist>;

const initialInput: PvChecklistInput = {
  projectType: "工商业光伏",
  stage: "备案",
  capacity: "",
  region: "",
};

export function PvChecklistTool() {
  const [input, setInput] = useState(initialInput);
  const [provider, setProvider] = useState<AiProvider>("local");
  const [result, setResult] = useState<PvResult | null>(null);
  const [aiText, setAiText] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const update = (key: keyof PvChecklistInput, value: string) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  const handleGenerate = async () => {
    setError("");
    setIsGenerating(true);

    try {
      if (provider === "local") {
        const output = await aiGenerate(input, generatePvChecklist);
        setResult(output);
        setAiText("");
      } else {
        const text = await generateWithRemoteAi({
          provider,
          task: "生成光伏、风电、储能项目资料清单",
          input,
          fallbackPrompt:
            "请按“所需资料清单、注意事项、常见缺失资料、下一步建议”四个部分输出，内容适合资料员直接复制使用。",
        });
        const localChecklist = await aiGenerate(input, generatePvChecklist);
        setAiText(text);
        setResult(localChecklist);
      }
    } catch (remoteError) {
      const output = await aiGenerate(input, generatePvChecklist);
      setResult(output);
      setAiText("");
      setError(
        remoteError instanceof Error
          ? `${remoteError.message} 已自动回退为本地规则生成。`
          : "AI 生成失败，已自动回退为本地规则生成。",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const copyText = aiText || (result ? formatChecklistResult("项目资料清单", result) : "");

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader
        eyebrow="PV Checklist"
        title="光伏项目资料清单生成器"
        description="按项目类型、阶段、容量和地区，生成资料清单、注意事项、常见缺失资料和下一步建议。"
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[8px] border border-line bg-white p-6 shadow-sm">
          <div className="grid gap-5">
            <AiProviderSelect value={provider} onChange={setProvider} />
            <Field label="项目类型">
              <select
                className={inputClass}
                value={input.projectType}
                onChange={(event) => update("projectType", event.target.value)}
              >
                {["工商业光伏", "集中式光伏", "风电", "储能"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="项目阶段">
              <select
                className={inputClass}
                value={input.stage}
                onChange={(event) => update("stage", event.target.value)}
              >
                {["备案", "设计", "施工", "并网", "运维"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="项目容量">
              <input
                className={inputClass}
                value={input.capacity}
                onChange={(event) => update("capacity", event.target.value)}
                placeholder="例如：5MW / 10MWh"
              />
            </Field>
            <Field label="所在地区">
              <input
                className={inputClass}
                value={input.region}
                onChange={(event) => update("region", event.target.value)}
                placeholder="例如：江苏苏州"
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
            {isGenerating ? "生成中..." : "生成资料清单"}
          </button>
          {error ? (
            <p className="mt-4 rounded-[8px] border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              {error}
            </p>
          ) : null}
        </section>

        <ResultPanel
          title="生成结果"
          copyText={copyText}
          downloadText={copyText}
          downloadFilename="project-document-checklist.md"
        >
          {aiText ? (
            <div className="grid gap-6">
              <pre className="whitespace-pre-wrap rounded-[8px] bg-mist p-5 text-sm leading-7 text-ink">
                {aiText}
              </pre>
              {result ? (
                <ChecklistDownloadList
                  title="材料模板下载"
                  items={result.checklist}
                  context={input}
                />
              ) : null}
            </div>
          ) : result ? (
            <div className="grid gap-6">
              <ChecklistDownloadList
                title="所需资料清单"
                items={result.checklist}
                context={input}
              />
              <ResultList title="注意事项" items={result.notices} />
              <ResultList title="常见缺失资料" items={result.missing} />
              <ResultList title="下一步建议" items={result.nextSteps} />
            </div>
          ) : (
            <div className="rounded-[8px] bg-mist p-6 text-slate-600">
              填写左侧项目情况后生成清单。
            </div>
          )}
        </ResultPanel>
      </div>
    </main>
  );
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-3 text-base font-semibold text-ink">{title}</h3>
      <ul className="space-y-2 text-slate-700">
        {items.map((item) => (
          <li key={item} className="rounded-[8px] bg-mist px-4 py-3 leading-7">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
