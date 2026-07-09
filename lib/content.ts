import {
  ClipboardList,
  FileText,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type Tool = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export const tools: Tool[] = [
  {
    title: "光伏项目资料清单生成器",
    description: "按项目类型、阶段、容量和地区生成资料清单、缺失提醒与下一步建议。",
    href: "/tools/pv-document-checklist",
    icon: ClipboardList,
  },
  {
    title: "施工日志生成器",
    description: "把每日施工内容、人员机械、现场问题整理成正式施工日志。",
    href: "/tools/construction-daily-report",
    icon: FileText,
  },
  {
    title: "电站运维巡检报告生成器",
    description: "快速生成光伏、风电、储能电站巡检报告和整改建议记录。",
    href: "/tools/om-inspection-report",
    icon: Wrench,
  },
];

export const templates = [
  "光伏项目并网资料清单",
  "光伏项目施工日志模板",
  "风电场巡检报告模板",
  "储能电站安全检查表",
  "新能源EPC项目周报模板",
  "电站隐患整改通知单",
  "光伏电站运维月报模板",
  "升压站变更说明模板",
  "项目竣工验收资料清单",
  "电站体检报告模板",
];

export const articles = [
  {
    title: "光伏项目并网需要准备哪些资料？",
    summary: "梳理并网申请、接入系统、验收、调度、计量和电费结算资料的准备重点。",
  },
  {
    title: "工商业光伏备案流程清单",
    summary: "从业主资料、屋顶权属、备案申报到电网接入，整理工商业光伏常见流程。",
  },
  {
    title: "光伏项目施工资料怎么整理？",
    summary: "按施工准备、材料进场、隐蔽验收、质量记录和竣工移交建立资料目录。",
  },
  {
    title: "风电场巡检报告怎么写？",
    summary: "覆盖风机、箱变、集电线路、升压站和道路边坡等巡检报告写作要点。",
  },
  {
    title: "储能电站安全检查表怎么做？",
    summary: "围绕电池舱、PCS、消防、温控、BMS和应急预案设计安全检查清单。",
  },
  {
    title: "新能源EPC项目周报模板",
    summary: "提供进度、质量、安全、采购、设计变更和风险事项的周报结构。",
  },
  {
    title: "光伏电站运维月报怎么写？",
    summary: "结合发电量、等效小时、故障处理、组件清洗和消缺记录输出月报框架。",
  },
  {
    title: "光伏项目竣工验收资料清单",
    summary: "列出竣工图、试验报告、质量验收、设备资料和移交文件的归档范围。",
  },
  {
    title: "电站隐患整改通知单模板",
    summary: "说明隐患描述、整改要求、责任人、完成时限和复查结论的规范写法。",
  },
  {
    title: "升压站变更说明怎么写？",
    summary: "围绕变更原因、影响范围、技术依据、审批流程和资料闭环组织说明文件。",
  },
];
