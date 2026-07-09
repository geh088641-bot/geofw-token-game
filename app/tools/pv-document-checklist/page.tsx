import type { Metadata } from "next";
import { PvChecklistTool } from "./PvChecklistTool";

export const metadata: Metadata = {
  title: "光伏项目资料清单生成器",
  description:
    "根据项目类型、项目阶段、项目容量和所在地区，生成光伏、风电、储能项目资料清单、注意事项、常见缺失资料和下一步建议。",
};

export default function PvDocumentChecklistPage() {
  return <PvChecklistTool />;
}
