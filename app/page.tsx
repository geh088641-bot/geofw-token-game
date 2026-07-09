import type { Metadata } from "next";
import { ArrowRight, FileStack, Library, Newspaper, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ButtonLink";
import { SectionHeader } from "@/components/SectionHeader";
import { ToolCard } from "@/components/ToolCard";
import { articles, templates, tools } from "@/lib/content";

export const metadata: Metadata = {
  title: "光伏风电资料助手 - 光伏资料清单与施工日志生成器",
  description:
    "光伏风电资料助手是面向光伏、风电、储能、电站运维、EPC工程、资料员和项目经理的免费 AI 工具站，支持光伏资料清单、风电巡检报告、储能电站运维和施工日志生成。",
};

export default function HomePage() {
  return (
    <main>
      <section className="bg-white">
        <div className="mx-auto grid min-h-[82vh] max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-leaf">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              免费新能源项目工具站
            </p>
            <h1 className="text-5xl font-semibold leading-tight text-ink sm:text-6xl lg:text-7xl">
              光伏风电资料助手
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-9 text-slate-600">
              新能源项目资料、施工日志、运维巡检报告，一键生成
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/tools" icon={ArrowRight}>
                开始使用工具
              </ButtonLink>
              <ButtonLink href="/templates" icon={Library} variant="secondary">
                查看模板库
              </ButtonLink>
            </div>
          </div>
          <div className="rounded-[8px] border border-line bg-mist p-5 shadow-soft">
            <div className="rounded-[8px] bg-white p-5">
              <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
                <span className="text-sm font-semibold text-ink">项目资料工作台</span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-leaf">
                  Ready
                </span>
              </div>
              <div className="space-y-3">
                {["并网资料清单", "施工日志", "运维巡检报告", "隐患整改通知单"].map(
                  (item, index) => (
                    <div
                      key={item}
                      className="flex items-center justify-between rounded-[8px] border border-line px-4 py-4"
                    >
                      <div>
                        <p className="font-semibold text-ink">{item}</p>
                        <p className="mt-1 text-sm text-slate-500">新能源项目常用资料</p>
                      </div>
                      <span className="text-sm font-semibold text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeader
          eyebrow="Tools"
          title="四个核心工具，覆盖项目资料高频场景"
          description="围绕资料员、项目经理、EPC工程和运维团队的日常交付，把常用资料生成和下载跑通。"
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <ToolCard key={tool.href} tool={tool} />
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-20 lg:grid-cols-2">
          <a
            href="/templates"
            className="group rounded-[8px] border border-line bg-mist p-8 transition hover:-translate-y-1 hover:shadow-soft"
          >
            <FileStack className="h-9 w-9 text-leaf" aria-hidden="true" />
            <h2 className="mt-8 text-3xl font-semibold text-ink">模板库入口</h2>
            <p className="mt-4 leading-8 text-slate-600">
              内置光伏并网、施工日志、风电巡检、储能安全检查等 10 个模板方向。
            </p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ink">
              查看模板库
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </a>
          <a
            href="/articles"
            className="group rounded-[8px] border border-line bg-ink p-8 text-white transition hover:-translate-y-1 hover:shadow-soft"
          >
            <Newspaper className="h-9 w-9 text-emerald-200" aria-hidden="true" />
            <h2 className="mt-8 text-3xl font-semibold">SEO 文章入口</h2>
            <p className="mt-4 leading-8 text-slate-300">
              先内置 {articles.length} 篇新能源资料主题文章标题与摘要，用于后续扩展内容矩阵。
            </p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm font-semibold">
              查看文章
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeader
          eyebrow="Library"
          title="模板先行，后续逐步扩展为可下载资料库"
          description={`当前已预置 ${templates.length} 个模板卡片，覆盖光伏、风电、储能、EPC、运维和验收。`}
        />
      </section>
    </main>
  );
}
