import type { PvChecklistInput } from "@/lib/generators";

type MaterialTemplateSpec = {
  title?: string;
  documentName?: string;
  fields?: string[];
  body?: string[];
  attachments?: string[];
};

const specs: Record<string, MaterialTemplateSpec> = {
  屋顶权属证明: {
    documentName: "屋顶权属及使用说明",
    fields: ["建筑物名称", "建筑物地址", "产权人/权属单位", "屋顶面积", "不动产权证号", "使用期限"],
    body: [
      "兹证明【请填写产权人/权属单位】为【请填写建筑物名称】屋顶合法权属人或依法有权使用人。",
      "该建筑物位于【请填写详细地址】，拟用于建设【项目名称】。屋顶可使用面积约为【请填写】平方米。",
      "本单位确认上述屋顶权属清晰，不存在影响项目建设的抵押、查封、权属争议或其他限制情形；如存在特殊情况，已在备注中说明。",
      "本证明仅用于新能源项目备案、设计、并网或资料归档使用。",
    ],
    attachments: ["不动产权证/房屋权属证明复印件", "租赁或屋顶使用协议", "产权人营业执照或身份证明"],
  },
  用电主体营业执照: {
    documentName: "用电主体营业执照提交说明",
    fields: ["用电主体名称", "统一社会信用代码", "法定代表人", "注册地址", "用电户号", "联系人"],
    body: [
      "本材料用于说明【用电主体名称】作为本项目用电主体的基础资质信息。",
      "营业执照应提供清晰扫描件或复印件，并加盖用电主体公章。",
      "营业执照名称、用电户号主体、并网申请主体应保持一致；如不一致，应另附授权说明或关系证明。",
    ],
    attachments: ["营业执照复印件", "用电户号证明", "授权委托书（如适用）"],
  },
  屋面荷载复核资料: {
    documentName: "屋面荷载复核说明",
    fields: ["建筑物名称", "结构形式", "设计单位/复核单位", "组件布置面积", "新增荷载", "复核结论"],
    body: [
      "经对【建筑物名称】屋面结构、原设计资料和拟建光伏系统布置方案进行复核，拟建系统新增恒载约为【请填写】kN/m²。",
      "本次复核范围包括屋面承重构件、支架基础布置、检修通道及局部集中荷载影响。",
      "复核结论：【请填写：满足/需加固后满足/不满足】项目建设要求。",
    ],
    attachments: ["原建筑结构图", "光伏组件布置图", "荷载计算书", "复核单位资质文件"],
  },
  用户侧并网接入申请: {
    documentName: "用户侧并网接入申请书",
    fields: ["申请单位", "用电户号", "项目容量", "并网电压等级", "并网点位置", "联系人"],
    body: [
      "我单位拟在【项目建设地点】建设【项目名称】，项目容量为【项目容量】，现申请办理用户侧并网接入相关手续。",
      "项目拟采用【请填写并网方式】接入，初步并网点位于【请填写并网点位置】。",
      "我单位承诺提交资料真实、完整，并配合电网公司开展现场踏勘、接入方案确认、验收及并网调试工作。",
    ],
    attachments: ["项目备案文件", "用电主体资料", "项目总平面图", "一次接线图"],
  },
  项目备案申请表: {
    documentName: "项目备案申请表",
    fields: ["项目名称", "建设单位", "建设地点", "建设规模", "总投资", "建设内容", "计划开工时间", "计划投产时间"],
    body: [
      "项目名称：【项目名称】",
      "建设单位：【请填写建设单位】",
      "建设地点：【所在地区】",
      "建设规模：【项目容量】",
      "建设内容：【请填写组件/风机/储能系统、逆变器、升压或接入设施等主要建设内容】",
      "总投资：【请填写】万元。",
    ],
    attachments: ["投资主体资料", "建设地点说明", "容量及投资估算", "承诺书"],
  },
  投资主体资料: {
    documentName: "投资主体资料封面及清单",
    fields: ["投资主体名称", "统一社会信用代码", "法定代表人", "联系人", "联系电话", "通讯地址"],
    body: [
      "本资料用于归集投资主体基础信息及资质文件。",
      "投资主体应确保营业执照、授权文件、联系人信息和备案申报主体一致。",
    ],
    attachments: ["营业执照", "法定代表人身份证明", "授权委托书", "联系人身份证明"],
  },
  项目建设地点说明: {
    documentName: "项目建设地点说明",
    fields: ["项目名称", "建设地点", "场址范围", "土地/屋顶权属", "周边条件", "接入条件"],
    body: [
      "【项目名称】拟建设于【所在地区】【请填写详细地址或场址范围】。",
      "项目建设地点权属情况：【请填写土地、屋顶或场址权属情况】。",
      "周边交通、施工条件和接入条件：【请填写】。",
      "该地点具备开展新能源项目建设的基本条件，具体以主管部门、电网公司及相关专项审查意见为准。",
    ],
    attachments: ["场址位置图", "权属证明", "租赁或使用协议", "现场照片"],
  },
  建设规模及投资估算: {
    documentName: "建设规模及投资估算说明",
    fields: ["装机容量", "主要设备", "建设内容", "单位造价", "总投资", "资金来源"],
    body: [
      "项目规划建设规模为【项目容量】，主要建设内容包括【请填写】。",
      "项目总投资估算为【请填写】万元，其中设备购置费【请填写】万元，建筑安装工程费【请填写】万元，其他费用【请填写】万元。",
      "资金来源：【请填写自有资金/融资/其他】。",
    ],
    attachments: ["投资估算表", "设备清单", "建设方案"],
  },
  测风数据及资源评估报告: {
    documentName: "测风数据及风资源评估资料清单",
    fields: ["测风塔编号", "测风周期", "测风高度", "平均风速", "主导风向", "评估单位"],
    body: [
      "本材料用于归集风电项目测风数据、风资源评估结论和机组选型依据。",
      "测风周期为【请填写】，测风高度为【请填写】，代表年平均风速为【请填写】m/s。",
      "评估结论：【请填写风资源等级、可开发容量、推荐机型等】。",
    ],
    attachments: ["测风原始数据", "测风塔信息", "风资源评估报告", "微观选址报告"],
  },
  风机选型资料: {
    documentName: "风机选型说明",
    fields: ["拟选机型", "单机容量", "轮毂高度", "叶轮直径", "台数", "厂家"],
    body: [
      "结合项目风资源条件、场址地形、运输吊装条件和接入要求，拟选用【请填写机型】风力发电机组。",
      "单机容量【请填写】MW，轮毂高度【请填写】m，叶轮直径【请填写】m，数量【请填写】台。",
      "选型理由：【请填写发电量、可靠性、运输吊装、运维便利性等】。",
    ],
    attachments: ["机组技术参数", "功率曲线", "厂家资质", "型式认证资料"],
  },
  道路及吊装方案: {
    documentName: "道路及吊装方案摘要",
    fields: ["施工道路范围", "吊装平台数量", "主吊车型号", "运输路线", "安全控制点"],
    body: [
      "本方案适用于【项目名称】风机设备运输、道路施工、吊装平台布置及风机吊装作业。",
      "主吊设备拟采用【请填写】，吊装窗口及风速控制要求为【请填写】。",
      "重点安全控制措施：【请填写道路转弯半径、坡度、地基承载、吊装警戒等】。",
    ],
    attachments: ["道路平面图", "吊装平台布置图", "专项施工方案", "安全技术交底"],
  },
  集电线路路径资料: {
    documentName: "集电线路路径说明",
    fields: ["线路电压等级", "起止点", "线路长度", "敷设方式", "穿跨越情况", "路径审批情况"],
    body: [
      "【项目名称】集电线路拟采用【请填写电压等级】电压等级，起点为【请填写】，终点为【请填写】。",
      "线路全长约【请填写】km，敷设方式为【请填写架空/电缆/混合】。",
      "路径涉及的土地、林地、道路、河流、通信等情况：【请填写】。",
    ],
    attachments: ["路径图", "线路设计说明", "穿跨越协议", "路径审批文件"],
  },
};

export function materialTemplateFilename(materialName: string) {
  return `${materialName.replace(/[\\/:*?"<>|]/g, "-")}-模板.doc`;
}

export function materialTemplateHtml(materialName: string, context: PvChecklistInput) {
  const spec = specs[materialName] ?? buildGenericSpec(materialName);
  const projectName = "【请填写项目名称】";
  const projectType = context.projectType || "【请填写项目类型】";
  const stage = context.stage || "【请填写项目阶段】";
  const capacity = context.capacity || "【请填写项目容量】";
  const region = context.region || "【请填写所在地区】";
  const title = spec.documentName || spec.title || `${materialName}模板`;

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Microsoft YaHei", Arial, sans-serif; color: #111827; line-height: 1.75; }
    h1 { text-align: center; font-size: 24px; margin-bottom: 24px; }
    h2 { font-size: 18px; margin-top: 24px; border-bottom: 1px solid #d1d5db; padding-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    td, th { border: 1px solid #9ca3af; padding: 8px 10px; vertical-align: top; }
    .muted { color: #4b5563; }
    .signature { margin-top: 48px; text-align: right; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <h2>一、项目基本信息</h2>
  <table>
    <tr><td>项目名称</td><td>${projectName}</td></tr>
    <tr><td>项目类型</td><td>${escapeHtml(projectType)}</td></tr>
    <tr><td>项目阶段</td><td>${escapeHtml(stage)}</td></tr>
    <tr><td>项目容量</td><td>${escapeHtml(capacity)}</td></tr>
    <tr><td>所在地区</td><td>${escapeHtml(region)}</td></tr>
    <tr><td>建设单位</td><td>【请填写建设单位】</td></tr>
    <tr><td>联系人及电话</td><td>【请填写联系人及电话】</td></tr>
  </table>

  <h2>二、需填写内容</h2>
  <table>
    ${(spec.fields ?? []).map((field) => `<tr><td>${escapeHtml(field)}</td><td>【请填写】</td></tr>`).join("")}
  </table>

  <h2>三、正文模板</h2>
  ${(spec.body ?? []).map((paragraph) => `<p>${escapeHtml(fillProjectInfo(paragraph, context, projectName))}</p>`).join("")}

  <h2>四、附件清单</h2>
  <ol>
    ${(spec.attachments ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
  </ol>

  <h2>五、备注</h2>
  <p class="muted">本模板为资料准备辅助文本，请结合当地主管部门、电网公司、业主和项目实际要求调整。涉及证照、权属、检测报告、批复等材料时，应以真实有效原件或加盖公章复印件为准。</p>

  <div class="signature">
    <p>建设单位（盖章）：________________</p>
    <p>日期：______年____月____日</p>
  </div>
</body>
</html>`;
}

function buildGenericSpec(materialName: string): MaterialTemplateSpec {
  return {
    documentName: `${materialName}资料模板`,
    fields: ["资料名称", "出具单位", "文件编号", "适用范围", "有效期限", "经办人"],
    body: [
      `本材料用于【项目名称】${materialName}资料准备、审批提交或项目归档。`,
      "资料内容应与项目实际情况一致，涉及单位名称、项目容量、建设地点、设备型号、文件编号等信息应逐项核对。",
      "如该材料需第三方机构、主管部门或电网公司出具，请在本模板基础上补充正式文件或原件扫描件。",
    ],
    attachments: [`${materialName}正式文件或扫描件`, "相关证明材料", "经办人或单位盖章页"],
  };
}

function fillProjectInfo(text: string, context: PvChecklistInput, projectName: string) {
  return text
    .replaceAll("【项目名称】", projectName)
    .replaceAll("【项目容量】", context.capacity || "【请填写项目容量】")
    .replaceAll("【所在地区】", context.region || "【请填写所在地区】");
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
