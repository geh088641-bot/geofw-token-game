import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { articles } from "@/lib/content";

export const metadata: Metadata = {
  title: "新能源项目资料 SEO 文章",
  description:
    "光伏风电资料助手文章列表，覆盖光伏并网资料、工商业光伏备案、施工资料整理、风电巡检报告、储能安全检查表等主题。",
};

export default function ArticlesPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader
        eyebrow="Articles"
        title="新能源项目资料文章"
        description="围绕光伏资料清单、风电巡检报告、储能电站运维和施工日志生成器持续建设 SEO 内容。"
      />
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {articles.map((article) => (
          <Link
            key={article.slug}
            href={`/articles/${article.slug}`}
            className="group rounded-[8px] border border-line bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
          >
            <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-[8px] bg-mist text-skydeep">
              <Newspaper className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-semibold text-ink">{article.title}</h2>
            <p className="mt-4 leading-8 text-slate-600">{article.summary}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink">
              阅读并下载资料模板
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
