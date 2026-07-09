import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/content";

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;

  return (
    <Link
      href={tool.href}
      className="group flex h-full flex-col rounded-[8px] border border-line bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-[8px] bg-mist text-leaf">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-semibold text-ink">{tool.title}</h2>
      <p className="mt-3 flex-1 leading-7 text-slate-600">{tool.description}</p>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink">
        打开工具
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
