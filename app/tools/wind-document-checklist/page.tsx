import type { Metadata } from "next";
import { WindChecklistTool } from "./WindChecklistTool";

export const metadata: Metadata = {
  title: "风电项目资料清单生成器",
  description:
    "根据风电项目阶段、项目容量和所在地区，生成风电备案、设计、施工、并网、运维资料清单、注意事项和下一步建议。",
};

export default function WindDocumentChecklistPage() {
  return <WindChecklistTool />;
}
