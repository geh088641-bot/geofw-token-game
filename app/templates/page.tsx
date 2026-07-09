import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { templates } from "@/lib/content";

export const metadata: Metadata = {
  title: "新能源资料模板库",
  description:
    "光伏风电资料助手模板库，提供光伏项目并网资料清单、施工日志、风电场巡检报告、储能电站安全检查表等模板入口。",
};

export default function TemplatesPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader
        eyebrow="Templates"
        title="新能源资料模板库"
        description="先内置常见模板入口，覆盖并网、施工、运维、安全、周报、验收和整改场景。"
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template, index) => (
          <article key={template} className="rounded-[8px] border border-line bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-mist text-leaf">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-sm font-semibold text-slate-400">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h2 className="mt-7 text-xl font-semibold text-ink">{template}</h2>
            <p className="mt-3 leading-7 text-slate-600">
              适用于新能源项目资料整理、内部流转和交付归档。
            </p>
            <button
              type="button"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              即将开放
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}
