import { evaluateJobWithAI } from "./evaluator.js?v=202607061200";

const STORAGE_KEY = "geoflow-career-jobs-v1";
const STATUSES = ["待评估", "已评分", "建议申请", "已投递", "约面试", "一面", "二面", "HR面", "Offer", "放弃", "拒绝"];

const $ = (selector) => document.querySelector(selector);
const form = $("#evaluation-form");
const resultPanel = $("#result");
const toast = $("#toast");
let currentInput = null;
let currentResult = null;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function readJobs() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeJobs(jobs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  } catch {
    showToast("浏览器存储不可用，请检查隐私设置");
  }
}

function listHtml(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderResult(input, result) {
  $("#result-role").textContent = `${input.company} · ${input.role}`;
  $("#result-score").textContent = result.score.toFixed(1);
  $("#result-badge").textContent = result.shouldApply ? "建议投入" : "谨慎投入";
  $("#result-badge").className = result.shouldApply ? "apply" : "hold";
  $("#result-verdict").textContent = result.rating;
  $("#result-summary").textContent = result.score >= 4
    ? "岗位整体匹配度达到重点投入线。下一步应验证风险，并针对 JD 定制材料。"
    : "岗位尚未达到重点投入线。建议先核实缺失信息，不要立即投入大量时间。";
  $("#dimension-grid").innerHTML = result.dimensions.map((item) => `
    <div class="dimension">
      <div><span>${escapeHtml(item.label)}</span><b>${item.score.toFixed(1)}</b></div>
      <div class="dimension-bar"><span style="width:${item.score * 20}%"></span></div>
    </div>`).join("");
  $("#strengths").innerHTML = listHtml(result.strengths);
  $("#gaps").innerHTML = listHtml(result.gaps);
  $("#risks").innerHTML = listHtml(result.risks);
  $("#keywords").innerHTML = result.missingKeywords.map((item) => `<span>${escapeHtml(item)}</span>`).join("");
  $("#resume-strategy").innerHTML = listHtml(result.resumeStrategy);
  $("#interview-strategy").innerHTML = listHtml(result.interviewStrategy);
  $("#next-action").textContent = result.nextAction;
  resultPanel.hidden = false;
}

function buildResume(input, result) {
  if (result.resumeDraft) return result.resumeDraft;
  const skills = input.skills.split(/[，,、]/).map((item) => item.trim()).filter(Boolean);
  return `${input.role}｜定制简历草稿

目标公司：${input.company}
目标岗位：${input.role}
目标城市：${input.city}

职业摘要
拥有 ${input.years} 年相关工作经验，职业方向聚焦于${input.careerDirection}。具备 ${skills.slice(0, 5).join("、")} 等核心能力，希望在 ${input.role} 岗位中解决真实业务问题并持续创造可衡量成果。

核心能力
${skills.map((skill) => `• ${skill}`).join("\n")}

相关经历（请基于事实补充量化结果）
${input.experience}

针对岗位的表达优化建议
${result.resumeStrategy.map((item, index) => `${index + 1}. ${item}`).join("\n")}

匹配关键词（仅保留你真实具备的部分）
${result.missingKeywords.join(" / ")}

真实性声明
本草稿由 AI 求职作战台根据用户输入重组。请逐项核对，删除不准确内容；不得虚构任职经历、项目成果、学历或技能。`;
}

function renderResume(input, result) {
  $("#resume-empty").hidden = true;
  $("#resume-editor-wrap").hidden = false;
  $("#resume-draft").value = buildResume(input, result);
}

function saveEvaluation(input, result) {
  const jobs = readJobs();
  jobs.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    company: input.company,
    role: input.role,
    city: input.city,
    salary: input.salaryRange,
    score: result.score,
    status: result.shouldApply ? "建议申请" : "已评分",
    createdAt: new Date().toISOString(),
  });
  writeJobs(jobs.slice(0, 100));
  renderBoard();
}

function formatDate(iso) {
  return new Intl.DateTimeFormat("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function renderBoard() {
  const jobs = readJobs();
  $("#board-empty").hidden = jobs.length > 0;
  $("#board-table-wrap").hidden = jobs.length === 0;
  $("#board-body").innerHTML = jobs.map((job) => `
    <tr>
      <td><strong>${escapeHtml(job.company)}</strong><span>${escapeHtml(job.role)}</span></td>
      <td>${escapeHtml(job.city)}</td>
      <td>${escapeHtml(job.salary)}</td>
      <td><b class="table-score ${job.score >= 4 ? "high" : ""}">${Number(job.score).toFixed(1)}</b></td>
      <td><select data-action="status" data-id="${escapeHtml(job.id)}" aria-label="${escapeHtml(job.company)} ${escapeHtml(job.role)} 当前状态">${STATUSES.map((status) => `<option ${job.status === status ? "selected" : ""}>${status}</option>`).join("")}</select></td>
      <td>${formatDate(job.createdAt)}</td>
      <td><button class="delete-button" data-action="delete" data-id="${escapeHtml(job.id)}" aria-label="删除 ${escapeHtml(job.company)} ${escapeHtml(job.role)}">删除</button></td>
    </tr>`).join("");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = $("#form-error");
  error.textContent = "";
  if (!form.checkValidity()) {
    error.textContent = "请先填写所有必填字段，再开始评估。";
    form.reportValidity();
    return;
  }

  const button = form.querySelector(".evaluate-button");
  const input = Object.fromEntries(new FormData(form).entries());
  button.classList.add("loading");
  button.disabled = true;

  try {
    const result = await evaluateJobWithAI(input);
    currentInput = input;
    currentResult = result;
    renderResult(input, result);
    renderResume(input, result);
    saveEvaluation(input, result);
    resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("评估完成，岗位已保存到求职看板");
  } catch (err) {
    console.error("Job evaluation failed", err);
    error.textContent = err?.message || "评估暂时失败，请稍后重试。你的输入仍保留在页面中。";
  } finally {
    button.classList.remove("loading");
    button.disabled = false;
  }
});

$("#board-body").addEventListener("change", (event) => {
  const select = event.target.closest('[data-action="status"]');
  if (!select) return;
  const jobs = readJobs();
  const target = jobs.find((job) => job.id === select.dataset.id);
  if (target) target.status = select.value;
  writeJobs(jobs);
  showToast("岗位状态已更新");
});

$("#board-body").addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="delete"]');
  if (!button) return;
  writeJobs(readJobs().filter((job) => job.id !== button.dataset.id));
  renderBoard();
  showToast("岗位记录已删除");
});

$("#copy-resume").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("#resume-draft").value);
    showToast("简历草稿已复制");
  } catch {
    $("#resume-draft").select();
    document.execCommand("copy");
    showToast("简历草稿已复制");
  }
});

$("#print-resume").addEventListener("click", () => {
  document.body.classList.add("printing-resume");
  window.print();
  window.setTimeout(() => document.body.classList.remove("printing-resume"), 300);
});

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    }), { threshold: 0.12 })
  : null;
document.querySelectorAll(".reveal").forEach((node) => revealObserver ? revealObserver.observe(node) : node.classList.add("visible"));

const scrollTargets = document.querySelectorAll(
  "main > section:not(.hero), .feature-card, .capability-grid article, .form-panel, .insight-grid article"
);
scrollTargets.forEach((node, index) => {
  node.classList.add("scroll-reveal");
  node.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`);
  if (revealObserver) revealObserver.observe(node);
  else node.classList.add("visible");
});

renderBoard();
