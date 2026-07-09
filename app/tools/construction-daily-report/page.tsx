import type { Metadata } from "next";
import { ConstructionDailyReportTool } from "./ConstructionDailyReportTool";

export const metadata: Metadata = {
  title: "施工日志生成器",
  description:
    "输入日期、天气、今日施工内容、人员机械情况、现场问题和明日计划，一键生成新能源项目正式施工日志。",
};

export default function ConstructionDailyReportPage() {
  return <ConstructionDailyReportTool />;
}
