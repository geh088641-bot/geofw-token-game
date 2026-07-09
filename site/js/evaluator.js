const DIMENSION_LABELS = {
  skill: "技能匹配",
  experience: "经验层级",
  salary: "薪资匹配",
  city: "城市匹配",
  clarity: "JD 清晰度",
  risk: "风险健康度",
  growth: "成长空间",
  goal: "目标一致性",
};

const STOP_WORDS = new Set([
  "负责", "要求", "优先", "相关", "工作", "岗位", "能力", "经验", "熟悉", "具备",
  "以及", "进行", "能够", "良好", "以上", "公司", "业务", "团队", "产品",
]);

const RISK_PATTERNS = [
  ["996", "明确出现 996 工作制"],
  ["大小周", "存在大小周安排"],
  ["单休", "存在单休安排"],
  ["无条件加班", "强调无条件加班"],
  ["狼性", "以“狼性”描述团队文化"],
  ["抗压能力强", "对抗压的强调高于岗位支持"],
  ["服从安排", "职责边界可能不清晰"],
  ["薪资面议", "薪资信息不透明"],
  ["年轻团队", "可能隐含年龄偏好"],
];

const GROWTH_WORDS = ["从0到1", "0-1", "战略", "负责人", "主导", "创新", "AI", "国际化", "增长", "新业务", "晋升", "培训"];

function clamp(value, min = 1, max = 5) {
  return Math.min(max, Math.max(min, value));
}

function round(value) {
  return Math.round(value * 10) / 10;
}

function normalize(text = "") {
  return text.toLowerCase().replace(/\s+/g, "");
}

function tokenize(text = "") {
  return [...new Set(
    text
      .replace(/[，、；/|]/g, ",")
      .split(/[,.\s：:（）()【】\[\]\n]+/)
      .map((item) => item.trim())
      .filter((item) => item.length >= 2 && !STOP_WORDS.has(item))
  )];
}

function parseSalary(text = "") {
  const values = [...text.toLowerCase().matchAll(/(\d+(?:\.\d+)?)\s*k/g)].map((match) => Number(match[1]));
  if (!values.length) return null;
  return { min: values[0], max: values[1] || values[0] };
}

function parseRequiredYears(jd = "") {
  const range = jd.match(/(\d+)\s*[-至~—]\s*(\d+)\s*年/);
  if (range) return { min: Number(range[1]), max: Number(range[2]) };
  const single = jd.match(/(\d+)\s*年(?:以上|及以上|经验)/);
  return single ? { min: Number(single[1]), max: Number(single[1]) + 4 } : null;
}

function rating(score) {
  if (score >= 4.5) return "强烈建议申请";
  if (score >= 4) return "值得申请";
  if (score >= 3.5) return "可考虑，但不建议重点投入";
  if (score >= 3) return "低优先级";
  return "不建议申请";
}

export function mockEvaluateJob(input) {
  const jd = input.jd || "";
  const normalizedJd = normalize(jd);
  const userSkills = tokenize(input.skills);
  const matchedSkills = userSkills.filter((skill) => normalizedJd.includes(normalize(skill)));
  const skillScore = userSkills.length
    ? 1.8 + (matchedSkills.length / userSkills.length) * 3.2
    : 2.5;

  const requiredYears = parseRequiredYears(jd);
  const userYears = Number(input.years) || 0;
  let experienceScore = 3.6;
  if (requiredYears) {
    if (userYears >= requiredYears.min && userYears <= requiredYears.max + 2) experienceScore = 4.8;
    else if (userYears < requiredYears.min) experienceScore = clamp(4.5 - (requiredYears.min - userYears) * 0.7);
    else experienceScore = clamp(4.5 - (userYears - requiredYears.max) * 0.35);
  }

  const expected = parseSalary(input.expectedSalary);
  const offered = parseSalary(input.salaryRange);
  let salaryScore = 3.2;
  if (expected && offered) {
    if (offered.max >= expected.min && offered.min <= expected.max) salaryScore = 4.8;
    else if (offered.max < expected.min) salaryScore = clamp(4 - (expected.min - offered.max) / 5);
    else salaryScore = 4.2;
  }

  const targetCity = normalize(input.city);
  const cityMentioned = targetCity && normalizedJd.includes(targetCity);
  const cityScore = cityMentioned ? 4.9 : /远程|remote|全国/.test(normalizedJd) ? 4.4 : 3.1;

  let clarityScore = 1.8;
  if (jd.length >= 180) clarityScore += 1;
  if (/岗位职责|工作职责|你将|职责/.test(jd)) clarityScore += 0.7;
  if (/任职要求|职位要求|我们希望|要求/.test(jd)) clarityScore += 0.7;
  if (offered) clarityScore += 0.5;

  const riskSignals = RISK_PATTERNS.filter(([pattern]) => normalizedJd.includes(normalize(pattern))).map(([, label]) => label);
  const riskScore = clamp(4.8 - riskSignals.length * 0.75);
  const growthHits = GROWTH_WORDS.filter((word) => normalizedJd.includes(normalize(word)));
  const growthScore = clamp(2.7 + growthHits.length * 0.38);

  const directionTokens = tokenize(`${input.careerDirection} ${input.role}`);
  const directionHits = directionTokens.filter((token) => normalizedJd.includes(normalize(token)) || normalize(input.role).includes(normalize(token)));
  const goalScore = clamp(2.4 + Math.min(2.5, directionHits.length * 0.65));

  const dimensions = {
    skill: round(skillScore),
    experience: round(experienceScore),
    salary: round(salaryScore),
    city: round(cityScore),
    clarity: round(clarityScore),
    risk: round(riskScore),
    growth: round(growthScore),
    goal: round(goalScore),
  };
  const weights = { skill: 0.24, experience: 0.14, salary: 0.12, city: 0.1, clarity: 0.1, risk: 0.12, growth: 0.1, goal: 0.08 };
  const score = round(Object.entries(dimensions).reduce((sum, [key, value]) => sum + value * weights[key], 0));

  const jdKeywords = tokenize(jd).filter((word) => /[a-zA-Z]{2,}|[\u4e00-\u9fa5]{2,8}/.test(word));
  const missingKeywords = jdKeywords
    .filter((word) => !normalize(`${input.skills} ${input.experience}`).includes(normalize(word)))
    .slice(0, 6);

  const strengths = [];
  if (matchedSkills.length) strengths.push(`核心技能与 JD 匹配：${matchedSkills.slice(0, 4).join("、")}`);
  if (experienceScore >= 4) strengths.push("工作年限处于岗位合理区间");
  if (salaryScore >= 4) strengths.push("岗位薪资与期望区间存在交集");
  if (cityScore >= 4) strengths.push("工作地点符合职业目标");
  if (growthScore >= 4) strengths.push("岗位包含明确的业务成长或主导机会");
  if (!strengths.length) strengths.push("目前没有足够强的直接匹配证据");

  const gaps = [];
  if (skillScore < 4) gaps.push(`已填写技能中仅 ${matchedSkills.length}/${userSkills.length || 0} 项在 JD 中直接出现`);
  if (experienceScore < 3.8) gaps.push(userYears < (requiredYears?.min || 0) ? "当前年限低于岗位显性要求" : "可能存在经验层级或 downlevel 偏差");
  if (salaryScore < 3.8) gaps.push("薪资区间与个人期望存在差距");
  if (cityScore < 4) gaps.push("JD 未明确支持目标城市或远程办公");
  if (!gaps.length) gaps.push("未发现明显硬性不匹配，仍需在面试中验证职责边界");

  if (!riskSignals.length) riskSignals.push("未命中显性高风险词，仍需核实加班、汇报线和绩效机制");

  const resumeStrategy = [
    matchedSkills.length ? `在摘要首屏突出 ${matchedSkills.slice(0, 3).join("、")} 的应用成果` : "先补充与岗位要求直接相关的真实项目证据",
    "每段经历使用“动作 + 场景 + 可量化结果”表达",
    missingKeywords.length ? `如有真实经验，补充关键词：${missingKeywords.slice(0, 3).join("、")}` : "保持关键词与 JD 表述一致，但不要堆砌",
  ];
  const interviewStrategy = [
    "准备 2 个与岗位核心职责对应的 STAR 故事",
    riskSignals[0].startsWith("未命中") ? "主动确认成功标准、汇报线与试用期目标" : `重点核实风险：${riskSignals[0]}`,
    experienceScore < 3.8 ? "准备解释层级差异，并用业务复杂度证明胜任力" : "准备一个失败复盘，展示判断与迭代能力",
  ];

  let nextAction = "保存岗位，补充信息后再决定是否投入";
  if (score >= 4.5) nextAction = "优先申请：生成定制简历，并在 24 小时内完成投递";
  else if (score >= 4) nextAction = "建议申请：生成定制简历并准备 2 个面试故事";
  else if (score >= 3.5) nextAction = "先做 15 分钟信息核验，不要投入过多定制时间";
  else if (score >= 3) nextAction = "降低优先级，仅在补足关键信息后考虑";
  else nextAction = "暂不申请，把时间留给匹配度更高的岗位";

  return {
    score,
    rating: rating(score),
    shouldApply: score >= 4,
    dimensions: Object.entries(dimensions).map(([key, value]) => ({ key, label: DIMENSION_LABELS[key], score: value })),
    strengths,
    gaps,
    risks: riskSignals,
    missingKeywords: missingKeywords.length ? missingKeywords : ["岗位成果指标", "团队规模", "汇报对象"],
    resumeStrategy,
    interviewStrategy,
    nextAction,
  };
}

export async function evaluateJobWithAI(input) {
  const response = await fetch("/api/jobs/evaluate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(input),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || "AI 分析暂时失败，请稍后重试");
    error.status = response.status;
    throw error;
  }
  return payload;
}
