import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { DownloadTextButton } from "@/components/DownloadTextButton";
import { findTemplate, templateToMarkdown, templates } from "@/lib/content";

type TemplateDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return templates.map((template) => ({ slug: template.slug }));
}

export async function generateMetadata({
  params,
}: TemplateDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = findTemplate(slug);

  if (!template) {
    return {
      title: "模板不存在",
    };
  }

  return {
    title: `${template.title}下载`,
    description: `${template.title}，包含模板字段、正文框架、使用提示，可直接下载 Markdown 版本。`,
  };
}

export default async function TemplateDetailPage({ params }: TemplateDetailPageProps) {
  const { slug } = await params;
  const template = findTemplate(slug);

  if (!template) {
    notFound();
  }

  const markdown = templateToMarkdown(template);

  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <Link
        href="/templates"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        返回模板库
      </Link>

      <div className="mt-8 rounded-[8px] border border-line bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-leaf">
              {template.category}
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-tight text-ink">
              {template.title}
            </h1>
            <p className="mt-4 text-lg leading-8 text-slate-600">{template.summary}</p>
          </div>
          <DownloadTextButton
            filename={`${template.slug}.md`}
            text={markdown}
            label="下载模板"
          />
        </div>

        <section className="mt-8 rounded-[8px] bg-mist p-5">
          <h2 className="text-lg font-semibold text-ink">模板字段</h2>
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
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-ink">正文框架</h2>
          <ol className="mt-4 space-y-2">
            {template.outline.map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-[8px] border border-line px-4 py-3 leading-7 text-slate-700"
              >
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-8 rounded-[8px] border border-amber-100 bg-amber-50 p-5">
          <h2 className="text-lg font-semibold text-amber-950">使用提示</h2>
          <p className="mt-3 leading-8 text-amber-900">{template.tips}</p>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-ink">Markdown 预览</h2>
          <pre className="mt-4 max-h-[520px] overflow-auto whitespace-pre-wrap rounded-[8px] bg-ink p-5 text-sm leading-7 text-slate-100">
            {markdown}
          </pre>
        </section>
      </div>
    </main>
  );
}
