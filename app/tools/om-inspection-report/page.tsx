import type { Metadata } from "next";
import { OmInspectionReportTool } from "./OmInspectionReportTool";

export const metadata: Metadata = {
  title: "电站运维巡检报告生成器",
  description:
    "输入电站类型、巡检日期、设备状态、发现问题和整改建议，生成光伏电站、风电场、储能电站正式运维巡检报告。",
};

export default function OmInspectionReportPage() {
  return <OmInspectionReportTool />;
}
