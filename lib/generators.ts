export type PvChecklistInput = {
  projectType: string;
  stage: string;
  capacity: string;
  region: string;
};

export type DailyReportInput = {
  date: string;
  weather: string;
  workContent: string;
  resources: string;
  issues: string;
  tomorrowPlan: string;
};

export type InspectionReportInput = {
  stationType: string;
  date: string;
  equipmentStatus: string;
  issues: string;
  suggestions: string;
};

export async function aiGenerate<TInput, TOutput>(
  input: TInput,
  localGenerator: (input: TInput) => TOutput,
): Promise<TOutput> {
  return localGenerator(input);
}

export function formatChecklistResult(
  title: string,
  result: ReturnType<typeof generatePvChecklist>,
) {
  return [
    `# ${title}`,
    "",
    "## 所需资料清单",
    ...result.checklist.map((item) => `- ${item}`),
    "",
    "## 注意事项",
    ...result.notices.map((item) => `- ${item}`),
    "",
    "## 常见缺失资料",
    ...result.missing.map((item) => `- ${item}`),
    "",
    "## 下一步建议",
    ...result.nextSteps.map((item) => `- ${item}`),
    "",
  ].join("\n");
}

export function generatePvChecklist(input: PvChecklistInput) {
  const typeMap: Record<string, string[]> = {
    工商业光伏: ["屋顶权属证明", "用电主体营业执照", "屋面荷载复核资料", "用户侧并网接入申请"],
    集中式光伏: ["土地合规证明", "升压站接入系统资料", "环评及水保资料", "项目核准或备案文件"],
    风电: ["测风数据及资源评估报告", "风机选型资料", "道路及吊装方案", "集电线路路径资料"],
    储能: ["储能系统技术方案", "消防设计资料", "电池舱设备资料", "并网及调度通信资料"],
  };

  const stageMap: Record<string, string[]> = {
    备案: ["项目备案申请表", "投资主体资料", "项目建设地点说明", "建设规模及投资估算"],
    设计: ["初步设计文件", "施工图设计文件", "设备技术规范书", "设计审查意见"],
    施工: ["施工组织设计", "开工报审资料", "材料设备进场报验", "隐蔽工程验收记录"],
    并网: ["并网申请资料", "电气试验报告", "保护定值单", "计量装置验收资料"],
    运维: ["设备台账", "巡检记录", "缺陷闭环记录", "发电量及性能分析报表"],
  };

  const checklist = [
    ...(typeMap[input.projectType] ?? []),
    ...(stageMap[input.stage] ?? []),
    "项目基本情况表",
    "参建单位资质文件",
    "安全管理资料",
    "质量验收记录",
  ];

  return {
    checklist,
    notices: [
      `${input.region || "项目所在地"}资料要求可能受地方能源主管部门和电网公司口径影响，提交前应复核最新窗口要求。`,
      `${input.capacity || "项目容量"}规模项目应同步核对接入系统、调度通信、计量和消防资料是否需要专项审查。`,
      "所有扫描件建议统一命名，按阶段、专业、日期建立目录，便于并网和竣工移交。",
    ],
    missing: [
      "备案或核准文件版本不一致",
      "设备合格证、检测报告与现场型号不一致",
      "隐蔽工程验收记录缺少照片或签字",
      "并网试验、保护定值、计量验收资料未闭环",
    ],
    nextSteps: [
      "按项目阶段建立资料台账，标记责任人和预计完成时间。",
      "先补齐影响审批、并网和验收的关键资料。",
      "将资料清单同步给业主、设计、施工、监理和运维单位确认。",
    ],
  };
}

export function generateDailyReport(input: DailyReportInput) {
  return [
    "施工日志",
    "",
    `日期：${input.date || "未填写"}`,
    `天气：${input.weather || "未填写"}`,
    "",
    "一、今日施工内容",
    input.workContent || "今日施工内容未填写。",
    "",
    "二、人员及机械情况",
    input.resources || "人员机械情况未填写。",
    "",
    "三、现场质量与安全情况",
    input.issues ? `现场发现问题：${input.issues}` : "现场未反馈重大质量、安全或进度异常问题。",
    "",
    "四、协调事项及处理情况",
    input.issues
      ? "已要求相关责任单位跟踪处理，并在后续施工中复查闭环。"
      : "现场施工组织基本正常，各专业配合情况良好。",
    "",
    "五、明日计划",
    input.tomorrowPlan || "明日计划未填写。",
    "",
    "记录人：",
    "项目负责人：",
  ].join("\n");
}

export function generateInspectionReport(input: InspectionReportInput) {
  return [
    `${input.stationType || "电站"}运维巡检报告`,
    "",
    `巡检日期：${input.date || "未填写"}`,
    `电站类型：${input.stationType || "未填写"}`,
    "",
    "一、设备运行状态",
    input.equipmentStatus || "设备状态未填写。",
    "",
    "二、现场巡检发现问题",
    input.issues || "本次巡检未发现需立即停运处理的重大异常。",
    "",
    "三、整改建议",
    input.suggestions || "建议按运维规程持续跟踪设备状态，完善巡检记录和缺陷闭环台账。",
    "",
    "四、结论",
    "本次巡检已完成主要设备及现场环境检查。对发现问题应明确责任人、整改期限和复查要求，确保电站安全稳定运行。",
    "",
    "巡检人：",
    "审核人：",
  ].join("\n");
}
