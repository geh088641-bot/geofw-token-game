import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { ChecklistDownloadList } from "@/components/ChecklistDownloadList";
import { DownloadTextButton } from "@/components/DownloadTextButton";
import { findTemplate, templates, type Template } from "@/lib/content";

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
    description: `${template.title}，包含资料清单、填写字段、单项资料 Word 模板和归档提示。`,
  };
}

export default async function TemplateDetailPage({ params }: TemplateDetailPageProps) {
  const { slug } = await params;
  const template = findTemplate(slug);

  if (!template) {
    notFound();
  }

  const context = {
    projectType: inferProjectType(template.title, template.category),
    stage: inferStage(template.title, template.category),
    capacity: "",
    region: "",
  };
  const packageHtml = buildTemplatePackageHtml(template);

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
            filename={`${template.slug}-资料包.doc`}
            text={packageHtml}
            label="下载资料包"
            mimeType="application/msword;charset=utf-8"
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

        <section className="mt-8 rounded-[8px] border border-line p-5">
          <ChecklistDownloadList
            title="单项资料模板下载"
            items={template.fields}
            context={context}
          />
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[8px] border border-line bg-white p-5">
            <p className="text-sm font-semibold text-slate-500">资料包</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{template.fields.length} 项</p>
          </div>
          <div className="rounded-[8px] border border-line bg-white p-5">
            <p className="text-sm font-semibold text-slate-500">下载格式</p>
            <p className="mt-2 text-2xl font-semibold text-ink">Word</p>
          </div>
          <div className="rounded-[8px] border border-line bg-white p-5">
            <p className="text-sm font-semibold text-slate-500">填写方式</p>
            <p className="mt-2 text-2xl font-semibold text-ink">替换占位</p>
          </div>
        </section>
      </div>
    </main>
  );
}

function inferProjectType(title: string, category: string) {
  if (title.includes("风电") || category.includes("风电")) return "风电";
  if (title.includes("储能") || category.includes("储能")) return "储能";
  return "工商业光伏";
}

function inferStage(title: string, category: string) {
  if (title.includes("备案") || category.includes("备案")) return "备案";
  if (title.includes("设计") || title.includes("变更") || category.includes("设计")) return "设计";
  if (title.includes("施工") || category.includes("施工")) return "施工";
  if (title.includes("并网") || title.includes("验收") || category.includes("验收")) return "并网";
  return "运维";
}

function buildTemplatePackageHtml(template: Template) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(template.title)}</title>
  <style>
    body { font-family: "Microsoft YaHei", Arial, sans-serif; color: #111827; line-height: 1.75; }
    h1 { text-align: center; font-size: 24px; margin-bottom: 20px; }
    h2 { font-size: 18px; margin-top: 24px; border-bottom: 1px solid #d1d5db; padding-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    td, th { border: 1px solid #9ca3af; padding: 8px 10px; vertical-align: top; }
    .muted { color: #4b5563; }
  </style>
</head>
<body>
  <h1>${escapeHtml(template.title)}</h1>
  <p>${escapeHtml(template.summary)}</p>
  <h2>一、项目基本信息</h2>
  <table>
    <tr><td>项目名称</td><td>【请填写项目名称】</td></tr>
    <tr><td>建设单位</td><td>【请填写建设单位】</td></tr>
    <tr><td>项目地点</td><td>【请填写项目地点】</td></tr>
    <tr><td>装机容量</td><td>【请填写容量】</td></tr>
    <tr><td>编制日期</td><td>【请填写日期】</td></tr>
  </table>
  <h2>二、资料清单</h2>
  <table>
    <tr><th>序号</th><th>资料名称</th><th>出具/责任单位</th><th>文件编号</th><th>归档状态</th><th>备注</th></tr>
    ${template.fields
      .map(
        (field, index) =>
          `<tr><td>${index + 1}</td><td>${escapeHtml(field)}</td><td>【请填写】</td><td>【请填写】</td><td>□未收集 □已收集 □已盖章</td><td>【请填写】</td></tr>`,
      )
      .join("")}
  </table>
  <h2>三、正文框架</h2>
  <ol>
    ${template.outline.map((item) => `<li>${escapeHtml(item)}：【请填写】</li>`).join("")}
  </ol>
  <h2>四、使用提示</h2>
  <p class="muted">${escapeHtml(template.tips)}</p>
  <p class="muted">本资料包用于项目资料准备和内部归档，正式报批、并网、验收文件仍应以当地主管部门、电网公司、业主和监理要求为准。</p>
</body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
