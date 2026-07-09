import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, FileText } from "lucide-react";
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
        description="内置 10 套可直接参考的资料模板，覆盖并网、施工、运维、安全、周报、验收和整改场景。"
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {templates.map((template, index) => (
          <article key={template.title} className="rounded-[8px] border border-line bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-mist text-leaf">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="text-right">
                <span className="block text-sm font-semibold text-slate-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-leaf">
                  {template.category}
                </span>
              </div>
            </div>
            <h2 className="mt-7 text-2xl font-semibold text-ink">{template.title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{template.summary}</p>

            <div className="mt-6 rounded-[8px] bg-mist p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ClipboardList className="h-4 w-4 text-leaf" aria-hidden="true" />
                模板字段
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {template.fields.map((field) => (
                  <span
                    key={field}
                    className="rounded-full border border-line bg-white px-3 py-2 text-sm text-slate-700"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-ink">正文框架</h3>
              <ol className="space-y-2">
                {template.outline.map((item) => (
                  <li key={item} className="flex gap-3 rounded-[8px] border border-line px-4 py-3 text-sm leading-6 text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-5 rounded-[8px] border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              使用提示：{template.tips}
            </p>
            <Link
              href={`/templates/${template.slug}`}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-black"
            >
              查看详情并下载
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
