import type { Metadata } from "next";
import { SectionHeader } from "@/components/SectionHeader";
import { ToolCard } from "@/components/ToolCard";
import { tools } from "@/lib/content";

export const metadata: Metadata = {
  title: "新能源资料工具列表",
  description:
    "光伏风电资料助手工具列表，包含光伏项目资料清单生成器、施工日志生成器、电站运维巡检报告生成器。",
};

export default function ToolsPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader
        eyebrow="Tools"
        title="新能源项目资料工具"
        description="面向光伏、风电、储能、电站运维、EPC工程、资料员和项目经理的免费生成工具。"
      />
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <ToolCard key={tool.href} tool={tool} />
        ))}
      </div>
    </main>
  );
}
