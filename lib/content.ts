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
  {
    title: "风电项目资料清单生成器",
    description: "按风电项目阶段生成备案、设计、施工、并网、运维资料清单。",
    href: "/tools/wind-document-checklist",
    icon: ClipboardList,
  },
];

export type Template = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  fields: string[];
  outline: string[];
  tips: string;
};

export const templates: Template[] = [
  {
    slug: "pv-grid-connection-checklist",
    title: "光伏项目并网资料清单",
    category: "并网资料",
    summary: "适用于工商业光伏、集中式光伏项目并网申请、验收和调度资料准备。",
    fields: ["项目备案文件", "接入系统批复", "施工图及竣工图", "设备合格证与检测报告", "电气试验报告", "保护定值单", "计量装置资料", "并网验收申请表"],
    outline: ["一、项目基本资料", "二、电网接入与调度资料", "三、设备及施工质量资料", "四、试验与验收资料", "五、缺失资料跟踪表"],
    tips: "并网前优先核对接入批复、保护定值、计量验收和电气试验资料是否闭环。",
  },
  {
    slug: "pv-construction-daily-report",
    title: "光伏项目施工日志模板",
    category: "施工管理",
    summary: "用于每日记录光伏项目现场进度、人员机械、质量安全和次日计划。",
    fields: ["日期", "天气", "施工部位", "今日施工内容", "人员机械投入", "材料进场情况", "质量安全情况", "现场问题", "明日计划"],
    outline: ["一、今日施工内容", "二、人员及机械情况", "三、材料设备到场情况", "四、质量、安全及文明施工", "五、存在问题及协调事项", "六、明日施工计划"],
    tips: "日志应写清施工部位和工程量，避免只写“正常施工”等无法追溯的描述。",
  },
  {
    slug: "wind-farm-inspection-report",
    title: "风电场巡检报告模板",
    category: "运维巡检",
    summary: "覆盖风机、箱变、集电线路、升压站、道路边坡和通信系统巡检记录。",
    fields: ["巡检日期", "巡检人员", "风机运行状态", "箱变状态", "集电线路状态", "升压站设备状态", "发现问题", "整改建议"],
    outline: ["一、巡检范围", "二、设备运行情况", "三、现场环境及安全情况", "四、发现问题清单", "五、整改建议及完成时限", "六、巡检结论"],
    tips: "发现缺陷时建议同步记录机位号、设备编号、照片编号和整改责任人。",
  },
  {
    slug: "wind-grid-connection-checklist",
    title: "风电项目并网资料清单",
    category: "风电资料",
    summary: "适用于风电项目从核准、接入系统、升压站、集电线路到并网验收的资料准备。",
    fields: ["项目核准文件", "测风及资源评估报告", "接入系统批复", "风机设备资料", "箱变及集电线路资料", "升压站试验报告", "保护定值单", "并网验收申请"],
    outline: ["一、项目核准及前期资料", "二、风资源和设计资料", "三、电网接入与调度资料", "四、风机及电气设备资料", "五、试验验收资料", "六、并网移交资料"],
    tips: "风电并网资料要重点核对风机型号、集电线路、升压站保护定值和调度通信资料是否一致。",
  },
  {
    slug: "wind-construction-daily-report",
    title: "风电项目施工日志模板",
    category: "风电施工",
    summary: "用于记录风机基础、道路、吊装、集电线路、升压站等风电现场施工过程。",
    fields: ["日期", "天气及风速", "施工区域", "道路基础进度", "风机吊装情况", "集电线路施工", "人员机械", "质量安全问题", "明日计划"],
    outline: ["一、今日施工部位", "二、道路及基础施工", "三、风机吊装及设备安装", "四、集电线路和升压站工作", "五、人员机械及安全管理", "六、问题与明日计划"],
    tips: "风电施工日志应记录风速、吊装窗口、吊车型号和关键工序验收情况。",
  },
  {
    slug: "wind-completion-acceptance-checklist",
    title: "风电项目竣工验收资料清单",
    category: "风电验收",
    summary: "适用于风电项目竣工验收、质量评定、并网移交和资料归档。",
    fields: ["竣工图", "风机安装记录", "基础验收记录", "吊装记录", "集电线路试验", "升压站试验", "监理资料", "移交资料"],
    outline: ["一、前期审批资料", "二、设计及变更资料", "三、风机基础与吊装资料", "四、电气试验资料", "五、质量验收资料", "六、竣工移交资料"],
    tips: "风电竣工资料要把每台风机的基础、吊装、调试和缺陷消除记录按机位号归档。",
  },
  {
    slug: "ess-safety-checklist",
    title: "储能电站安全检查表",
    category: "安全检查",
    summary: "用于储能电站电池舱、PCS、消防、温控、BMS 和应急管理检查。",
    fields: ["检查日期", "电池舱状态", "PCS 状态", "消防系统", "温控系统", "BMS 告警", "安全标识", "应急物资", "整改责任人"],
    outline: ["一、基础安全条件", "二、电气设备检查", "三、消防与温控检查", "四、监控告警检查", "五、隐患及整改要求"],
    tips: "储能安全检查应重点关注温度异常、消防联动、舱内异味、告警记录和应急通道。",
  },
  {
    slug: "epc-weekly-report",
    title: "新能源EPC项目周报模板",
    category: "项目周报",
    summary: "用于 EPC 项目向业主汇报进度、质量、安全、采购、设计和风险事项。",
    fields: ["报告周期", "本周完成情况", "累计完成比例", "下周计划", "质量安全情况", "采购到货", "设计变更", "需协调事项"],
    outline: ["一、本周总体进展", "二、分项工程完成情况", "三、质量安全管理", "四、采购及到货情况", "五、设计变更与签证", "六、风险事项及需协调问题"],
    tips: "周报建议用计划值、实际值和偏差原因表达进度，不只写文字描述。",
  },
  {
    slug: "station-hazard-rectification-notice",
    title: "电站隐患整改通知单",
    category: "隐患整改",
    summary: "用于电站运维、安监检查或业主巡检后下发隐患整改要求。",
    fields: ["通知单编号", "隐患位置", "隐患描述", "整改要求", "责任单位", "责任人", "完成期限", "复查结论"],
    outline: ["一、隐患基本情况", "二、整改要求", "三、完成时限", "四、责任人确认", "五、复查意见"],
    tips: "通知单必须明确完成期限和复查标准，避免整改后无法判断是否合格。",
  },
  {
    slug: "pv-om-monthly-report",
    title: "光伏电站运维月报模板",
    category: "运维月报",
    summary: "适用于光伏电站月度发电量、设备状态、故障处理和消缺总结。",
    fields: ["统计月份", "装机容量", "月发电量", "等效利用小时", "设备可利用率", "故障记录", "消缺情况", "下月计划"],
    outline: ["一、电站运行概况", "二、发电量及关键指标", "三、设备故障与处理", "四、巡检维护工作", "五、安全管理情况", "六、下月运维计划"],
    tips: "月报应同步记录发电量偏差原因，如天气、限电、设备故障或组件积灰。",
  },
  {
    slug: "substation-change-description",
    title: "升压站变更说明模板",
    category: "设计变更",
    summary: "用于升压站设备、一次系统、二次保护、土建或通信方案变更说明。",
    fields: ["变更编号", "变更原因", "变更范围", "原设计方案", "调整后方案", "影响分析", "审批单位", "附件清单"],
    outline: ["一、变更背景", "二、原设计情况", "三、变更后方案", "四、技术及安全影响", "五、费用和工期影响", "六、审批及附件"],
    tips: "涉及保护、计量、调度通信的变更，应同步复核电网审批和试验资料。",
  },
  {
    slug: "completion-acceptance-checklist",
    title: "项目竣工验收资料清单",
    category: "竣工验收",
    summary: "适用于新能源项目竣工验收、资料归档、业主移交和审计检查。",
    fields: ["竣工图", "施工记录", "质量验收记录", "设备资料", "试验报告", "监理资料", "安全资料", "移交清单"],
    outline: ["一、项目审批及合同资料", "二、设计及变更资料", "三、施工过程资料", "四、质量验收资料", "五、设备及试验资料", "六、竣工移交资料"],
    tips: "竣工资料应按专业、阶段和文件编号统一归档，现场签字盖章版本优先保留。",
  },
  {
    slug: "station-health-check-report",
    title: "电站体检报告模板",
    category: "电站评估",
    summary: "用于对光伏、风电、储能电站进行运行健康度、隐患和提升空间评估。",
    fields: ["体检日期", "电站概况", "设备状态", "发电表现", "安全隐患", "运维管理", "整改建议", "综合评级"],
    outline: ["一、电站基本情况", "二、运行数据分析", "三、设备健康状态", "四、安全隐患排查", "五、运维管理评价", "六、整改建议与优先级"],
    tips: "体检报告建议把问题分为立即整改、计划整改和持续观察三类，便于安排预算和工期。",
  },
];

export function findTemplate(slug: string) {
  return templates.find((template) => template.slug === slug);
}

export function templateToMarkdown(template: Template) {
  return [
    `# ${template.title}`,
    "",
    `类别：${template.category}`,
    "",
    "## 适用说明",
    template.summary,
    "",
    "## 模板字段",
    ...template.fields.map((field) => `- ${field}`),
    "",
    "## 正文框架",
    ...template.outline.map((item) => `- ${item}`),
    "",
    "## 使用提示",
    template.tips,
    "",
  ].join("\n");
}

export type Article = {
  slug: string;
  title: string;
  summary: string;
  sections: string[];
  relatedMaterials: string[];
  projectType: string;
  stage: string;
};

export const articles: Article[] = [
  {
    slug: "pv-grid-connection-documents",
    title: "光伏项目并网需要准备哪些资料？",
    summary: "梳理并网申请、接入系统、验收、调度、计量和电费结算资料的准备重点。",
    projectType: "工商业光伏",
    stage: "并网",
    sections: [
      "光伏并网资料通常围绕项目主体、接入方案、设备质量、电气试验、保护计量和验收移交展开。",
      "资料员应优先核对并网申请主体、用电户号、项目容量、并网点、电压等级和图纸版本是否一致。",
      "提交前建议把电气试验、保护定值、计量装置和竣工图单独建档，因为这些资料最容易影响并网验收进度。",
    ],
    relatedMaterials: ["用户侧并网接入申请", "并网申请资料", "电气试验报告", "保护定值单", "计量装置验收资料", "项目基本情况表"],
  },
  {
    slug: "commercial-pv-filing-process",
    title: "工商业光伏备案流程清单",
    summary: "从业主资料、屋顶权属、备案申报到电网接入，整理工商业光伏常见流程。",
    projectType: "工商业光伏",
    stage: "备案",
    sections: [
      "工商业光伏备案通常先确认投资主体、建设地点、屋顶权属、建设规模和投资估算，再完成线上或窗口备案。",
      "屋顶类项目要特别关注产权人、用电主体、投资主体三者之间的授权关系，避免备案和并网阶段主体不一致。",
      "备案完成后应同步整理接入申请资料，减少项目从备案到接入方案确认之间的等待时间。",
    ],
    relatedMaterials: ["屋顶权属证明", "用电主体营业执照", "项目备案申请表", "投资主体资料", "项目建设地点说明", "建设规模及投资估算"],
  },
  {
    slug: "pv-construction-document-management",
    title: "光伏项目施工资料怎么整理？",
    summary: "按施工准备、材料进场、隐蔽验收、质量记录和竣工移交建立资料目录。",
    projectType: "工商业光伏",
    stage: "施工",
    sections: [
      "施工资料建议按施工准备、材料设备进场、隐蔽工程、质量验收、安全管理和竣工移交六类归档。",
      "每天的施工日志应记录施工部位、工程量、人员机械、材料到场、质量安全问题和明日计划。",
      "隐蔽工程、材料报验和质量验收记录应与现场照片、签字盖章、图纸编号保持一致。",
    ],
    relatedMaterials: ["施工组织设计", "开工报审资料", "材料设备进场报验", "隐蔽工程验收记录", "质量验收记录", "安全管理资料"],
  },
  {
    slug: "wind-farm-inspection-report-guide",
    title: "风电场巡检报告怎么写？",
    summary: "覆盖风机、箱变、集电线路、升压站和道路边坡等巡检报告写作要点。",
    projectType: "风电",
    stage: "运维",
    sections: [
      "风电场巡检报告应按风机、箱变、集电线路、升压站、道路边坡、通信监控和消防安全分区记录。",
      "发现缺陷时应写清机位号、设备编号、缺陷现象、风险等级、整改责任人和完成期限。",
      "巡检结论不应只写“运行正常”，应说明本次巡检范围、异常闭环情况和后续观察事项。",
    ],
    relatedMaterials: ["巡检记录", "设备台账", "缺陷闭环记录", "风机选型资料", "集电线路路径资料", "升压站接入系统资料"],
  },
  {
    slug: "ess-safety-checklist-guide",
    title: "储能电站安全检查表怎么做？",
    summary: "围绕电池舱、PCS、消防、温控、BMS和应急预案设计安全检查清单。",
    projectType: "储能",
    stage: "运维",
    sections: [
      "储能电站安全检查应覆盖电池舱、PCS、消防、温控、BMS、EMS、接地、防雷和应急物资。",
      "检查表要把告警记录、温度异常、消防联动、舱内异味和通道占用作为重点项。",
      "安全检查结论应明确是否需要立即停运、限期整改或持续观察。",
    ],
    relatedMaterials: ["储能系统技术方案", "消防设计资料", "电池舱设备资料", "设备台账", "巡检记录", "缺陷闭环记录"],
  },
  {
    slug: "epc-weekly-report-template",
    title: "新能源EPC项目周报模板",
    summary: "提供进度、质量、安全、采购、设计变更和风险事项的周报结构。",
    projectType: "工商业光伏",
    stage: "施工",
    sections: [
      "EPC周报应把计划进度、实际完成、偏差原因、下周计划、质量安全和需协调事项放在同一口径下说明。",
      "采购到货、设计变更、签证和外部手续要单列，方便项目经理判断风险是否影响节点。",
      "周报中的问题项应明确责任单位、责任人、完成时限和复查方式。",
    ],
    relatedMaterials: ["施工组织设计", "材料设备进场报验", "设计审查意见", "施工图设计文件", "安全管理资料", "质量验收记录"],
  },
  {
    slug: "pv-om-monthly-report-guide",
    title: "光伏电站运维月报怎么写？",
    summary: "结合发电量、等效小时、故障处理、组件清洗和消缺记录输出月报框架。",
    projectType: "工商业光伏",
    stage: "运维",
    sections: [
      "运维月报应包含发电量、等效利用小时、设备可利用率、故障停机、消缺记录和下月计划。",
      "发电量偏差需要结合天气、限电、设备故障、组件积灰和检修影响进行说明。",
      "月报中的缺陷应与设备台账和巡检记录形成闭环，避免只统计数量不跟踪结果。",
    ],
    relatedMaterials: ["设备台账", "巡检记录", "缺陷闭环记录", "发电量及性能分析报表", "质量验收记录", "安全管理资料"],
  },
  {
    slug: "pv-completion-acceptance-documents",
    title: "光伏项目竣工验收资料清单",
    summary: "列出竣工图、试验报告、质量验收、设备资料和移交文件的归档范围。",
    projectType: "工商业光伏",
    stage: "并网",
    sections: [
      "竣工验收资料应从审批文件、设计变更、施工记录、质量验收、设备资料和试验报告六个方向整理。",
      "竣工图、设备合格证、检测报告、隐蔽验收和电气试验报告是移交时的重点检查资料。",
      "资料目录建议按专业和文件编号统一排序，纸质版和电子版保持一致。",
    ],
    relatedMaterials: ["施工图设计文件", "隐蔽工程验收记录", "质量验收记录", "设备合格证、检测报告", "电气试验报告", "项目基本情况表"],
  },
  {
    slug: "hazard-rectification-notice-template",
    title: "电站隐患整改通知单模板",
    summary: "说明隐患描述、整改要求、责任人、完成时限和复查结论的规范写法。",
    projectType: "工商业光伏",
    stage: "运维",
    sections: [
      "隐患整改通知单应写清隐患位置、风险描述、整改要求、责任单位、完成期限和复查结论。",
      "重大隐患应同步明确临时控制措施，避免只下发整改要求但缺少现场风险控制。",
      "整改完成后应把照片、复查记录和责任人签字归档到缺陷闭环记录。",
    ],
    relatedMaterials: ["缺陷闭环记录", "巡检记录", "安全管理资料", "设备台账", "质量验收记录"],
  },
  {
    slug: "substation-change-description-guide",
    title: "升压站变更说明怎么写？",
    summary: "围绕变更原因、影响范围、技术依据、审批流程和资料闭环组织说明文件。",
    projectType: "风电",
    stage: "设计",
    sections: [
      "升压站变更说明应先交代变更背景，再说明原设计、变更后方案、影响范围、技术依据和审批流程。",
      "涉及保护、计量、调度通信和一次接线的变更，应同步复核电网接入要求和试验资料。",
      "变更说明应附变更图纸、设备资料、会议纪要、审批意见和费用工期影响分析。",
    ],
    relatedMaterials: ["升压站接入系统资料", "初步设计文件", "施工图设计文件", "设计审查意见", "保护定值单", "电气试验报告"],
  },
];

export function findArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}
