import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ChecklistDownloadList } from "@/components/ChecklistDownloadList";
import { findArticle, articles } from "@/lib/content";

type ArticleDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: ArticleDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = findArticle(slug);

  if (!article) {
    return { title: "文章不存在" };
  }

  return {
    title: article.title,
    description: `${article.summary} 页面内提供相关资料项的可填写 Word 模板下载。`,
  };
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { slug } = await params;
  const article = findArticle(slug);

  if (!article) {
    notFound();
  }

  const context = {
    projectType: article.projectType,
    stage: article.stage,
    capacity: "",
    region: "",
  };

  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <Link
        href="/articles"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        返回文章列表
      </Link>

      <article className="mt-8 rounded-[8px] border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-leaf">
          Guide
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight text-ink">
          {article.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">{article.summary}</p>

        <div className="mt-8 space-y-4">
          {article.sections.map((section) => (
            <p key={section} className="rounded-[8px] bg-mist px-5 py-4 leading-8 text-slate-700">
              {section}
            </p>
          ))}
        </div>

        <section className="mt-10 rounded-[8px] border border-line p-5">
          <ChecklistDownloadList
            title="相关资料模板下载"
            items={article.relatedMaterials}
            context={context}
          />
        </section>
      </article>
    </main>
  );
}
