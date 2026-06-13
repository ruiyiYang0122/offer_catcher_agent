import React, { useState, useMemo } from "react";

/* ============================================================
   Offer 捕手 · 学生求职匹配智能体
   - 功能一：海量岗位智能匹配排序（基于背景/技能/兴趣）
   - 功能二：简历—岗位匹配诊断 + 初筛命中率优化建议
   由你自部署的 LLM 代理（/api/llm）实时推理驱动，模型与密钥在服务端配置
   ============================================================ */

const C = {
  bg: "#F4F6F8",
  ink: "#0B1F2A",
  inkSoft: "#3A4A57",
  muted: "#6B7C89",
  line: "#E2E8EC",
  card: "#FFFFFF",
  teal: "#12B5A6",
  tealDeep: "#0E8C81",
  tealSoft: "#E7F7F5",
  amber: "#F0913A",
  amberSoft: "#FDF0E2",
  red: "#E2574C",
  navy: "#0E2A3B",
};

const SAMPLE = `教育背景：英国某大学计算机科学硕士（一年制，AI方向），已获剑桥大学 MPhil offer；本科为中外合办双学位，计算机科学，GPA 3.7。
技能：Python、PyTorch、LangChain；熟悉大模型应用开发、多智能体系统（Multi-Agent）、RAG 检索增强、Prompt 工程；了解 SFT/LoRA 微调、向量数据库（FAISS/Milvus）。
项目：① 异构多智能体金融反欺诈系统（毕业论文）——设计多个分工协作的 Agent 完成欺诈检测，准确率较单模型基线提升明显；② 关键词路由的 RAG 语音问答系统——并行 TTS、低延迟检索。
实习：一段算法相关实习（约 2 个月）。
语言：中英文流利。求职方向：大模型应用 / 算法工程师。`;

const JOBS = [
  { id: "J1", title: "大模型应用算法工程师", company: "某 AI 独角兽", city: "北京", salary: "30–55K·15薪",
    tags: ["LLM", "Agent", "RAG"],
    must: ["扎实的 LLM 应用经验", "熟悉 RAG / Agent 架构", "Python 工程能力"],
    plus: ["多智能体系统经验", "微调（SFT/LoRA）", "开源项目"],
    jd: "负责大模型在业务场景的落地，设计 RAG 与多智能体工作流，优化推理效果与延迟。" },
  { id: "J2", title: "风控 / 反欺诈算法工程师", company: "某头部支付公司", city: "上海", salary: "28–50K·14薪",
    tags: ["风控", "ML", "反欺诈"],
    must: ["机器学习建模能力", "反欺诈 / 风控相关经验", "特征工程与样本不均衡处理"],
    plus: ["图算法 / 多智能体", "实时风控系统", "金融科技背景"],
    jd: "搭建欺诈识别模型与策略，处理高度不均衡样本，落地实时风控决策引擎。" },
  { id: "J3", title: "NLP 算法工程师", company: "某头部互联网大厂", city: "深圳", salary: "32–55K·16薪",
    tags: ["NLP", "大模型", "搜索"],
    must: ["NLP / 大模型基础扎实", "深度学习框架（PyTorch）", "至少一段算法实习"],
    plus: ["顶会论文", "搜索 / 推荐经验", "分布式训练"],
    jd: "负责文本理解、检索与生成相关算法研发，支撑搜索与内容业务。" },
  { id: "J4", title: "智能体（Agent）研发工程师", company: "某 AI 创业公司", city: "杭州", salary: "25–45K·13薪",
    tags: ["Agent", "工程", "LLM"],
    must: ["熟悉 Agent / 工具调用范式", "较强的 Python 工程能力", "快速迭代意识"],
    plus: ["多智能体协作经验", "LangChain / LlamaIndex", "全栈能力"],
    jd: "构建可商用的智能体产品，设计多 Agent 协作、工具编排与评测体系。" },
  { id: "J5", title: "推荐 / 搜索算法工程师", company: "某短视频平台", city: "北京", salary: "30–52K·15薪",
    tags: ["推荐", "排序", "大数据"],
    must: ["推荐 / 排序算法经验", "大规模数据处理（Spark）", "线上 A/B 实验"],
    plus: ["召回 / 精排建模", "因果推断", "ANN 检索"],
    jd: "负责推荐召回与排序模型，提升核心业务指标，落地大规模线上系统。" },
  { id: "J6", title: "数据科学家", company: "某电商平台", city: "上海", salary: "26–46K·14薪",
    tags: ["数据科学", "建模", "业务"],
    must: ["统计 / 机器学习建模", "SQL + Python 数据分析", "业务问题抽象能力"],
    plus: ["因果推断 / 实验设计", "可视化", "行业理解"],
    jd: "用数据建模驱动业务决策，搭建预测模型、做实验设计与策略评估。" },
  { id: "J7", title: "机器学习工程师（MLE）", company: "某金融科技公司", city: "深圳", salary: "28–48K·14薪",
    tags: ["MLOps", "ML", "工程"],
    must: ["机器学习模型落地经验", "工程化 / MLOps 能力", "Python / 容器化"],
    plus: ["特征平台经验", "在线推理优化", "金融风控背景"],
    jd: "负责模型从训练到上线全流程，搭建特征与推理服务，保障稳定性与时延。" },
  { id: "J8", title: "算法产品经理（AI 方向）", company: "某大模型公司", city: "北京", salary: "25–45K·15薪",
    tags: ["产品", "AI", "落地"],
    must: ["理解大模型 / AI 能力边界", "产品需求与方案设计", "跨团队沟通"],
    plus: ["技术背景（能读代码）", "B 端落地经验", "数据驱动"],
    jd: "定义 AI 产品形态，衔接算法与业务，推动大模型能力商业化落地。" },
  { id: "J9", title: "后端开发工程师（Python）", company: "某 SaaS 公司", city: "成都", salary: "20–35K·13薪",
    tags: ["后端", "Python", "工程"],
    must: ["扎实的后端工程能力", "熟悉 Web 框架与数据库", "高并发 / 接口设计"],
    plus: ["微服务", "云原生", "AI 应用集成经验"],
    jd: "负责核心服务端研发，设计高可用 API 与数据存储方案。" },
  { id: "J10", title: "数据分析师", company: "某快消 / 咨询", city: "广州", salary: "15–28K·13薪",
    tags: ["分析", "SQL", "商业"],
    must: ["SQL + Excel + 可视化", "业务分析与洞察", "沟通汇报能力"],
    plus: ["Python 分析", "行业经验", "BI 工具"],
    jd: "负责经营数据分析、看板搭建与商业洞察，支持决策。" },
];

/* ---------------- Claude API helper ---------------- */
function extractJSON(text) {
  let t = (text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
  const firstArr = t.indexOf("["), firstObj = t.indexOf("{");
  let start = -1;
  if (firstArr === -1) start = firstObj;
  else if (firstObj === -1) start = firstArr;
  else start = Math.min(firstArr, firstObj);
  if (start === -1) throw new Error("no json");
  t = t.slice(start);
  // try direct parse, else progressively trim from the end
  for (let end = t.length; end > 0; end--) {
    const slice = t.slice(0, end);
    try { return JSON.parse(slice); } catch (e) { /* keep trimming */ }
  }
  throw new Error("parse failed");
}

async function callLLM(prompt) {
  // 调用同源后端代理：密钥与模型都在服务端（api/llm.js）配置，前端永不接触 key
  const res = await fetch("/api/llm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) throw new Error("API " + res.status);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return extractJSON(data.text || "");
}

/* ---------------- Score Ring ---------------- */
function Ring({ value = 0, size = 64, stroke = 7, label }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const off = circ * (1 - v / 100);
  const color = v >= 80 ? C.teal : v >= 60 ? C.amber : C.red;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.line} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={off}
          style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.7,.3,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
        <span style={{ fontSize: size * 0.30, fontWeight: 800, color: C.ink, fontVariantNumeric: "tabular-nums" }}>{Math.round(v)}</span>
        {label && <span style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>{label}</span>}
      </div>
    </div>
  );
}

function Chip({ children, tone = "teal" }) {
  const map = {
    teal: { bg: C.tealSoft, fg: C.tealDeep },
    amber: { bg: C.amberSoft, fg: "#B96A1F" },
    ghost: { bg: "#EEF2F4", fg: C.inkSoft },
  }[tone];
  return (
    <span style={{ background: map.bg, color: map.fg, fontSize: 12, fontWeight: 600,
      padding: "3px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>{children}</span>
  );
}

export default function App() {
  const [view, setView] = useState("home"); // home | matching | results | deep
  const [profile, setProfile] = useState("");
  const [dir, setDir] = useState("");
  const [city, setCity] = useState("");
  const [matches, setMatches] = useState([]);
  const [err, setErr] = useState("");
  const [activeJob, setActiveJob] = useState(null);
  const [deep, setDeep] = useState(null);
  const [deepLoading, setDeepLoading] = useState(false);
  const [customJD, setCustomJD] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const jobById = useMemo(() => Object.fromEntries(JOBS.map((j) => [j.id, j])), []);

  async function runMatch() {
    if (!profile.trim()) { setErr("请先粘贴你的简历或背景信息"); return; }
    setErr(""); setView("matching"); setMatches([]);
    const prompt =
`你是资深校园招聘顾问与简历初筛官。下面是一名学生的求职档案与若干岗位，请逐一评估匹配度。

【学生档案】
方向偏好：${dir || "未填写"}
期望城市：${city || "不限"}
背景/简历：
${profile}

【岗位列表】
${JOBS.map((j) => `- ${j.id} | ${j.title}（${j.company}）核心要求：${j.must.join("、")}；加分：${j.plus.join("、")}`).join("\n")}

只输出一个 JSON 数组，禁止任何解释或 markdown。每个元素：
{"id":"岗位id","score":匹配分0-100整数,"fit":"最匹配的一点(≤10字)","gap":"最大缺口(≤10字)","reason":"一句话推荐(≤25字)"}
按 score 从高到低排序，必须覆盖全部岗位。`;
    try {
      const arr = await callLLM(prompt);
      const norm = (Array.isArray(arr) ? arr : []).filter((m) => jobById[m.id]);
      norm.sort((a, b) => b.score - a.score);
      setMatches(norm);
      setView("results");
    } catch (e) {
      setErr("匹配失败，请重试。" + (e.message || ""));
      setView("home");
    }
  }

  async function runDeep(job, jdOverride) {
    setActiveJob(job); setDeep(null); setDeepLoading(true); setView("deep");
    const jdText = jdOverride
      ? `自定义岗位 JD：\n${jdOverride}`
      : `目标岗位：${job.title}（${job.company}）\n核心要求：${job.must.join("、")}\n加分项：${job.plus.join("、")}\n职责：${job.jd}`;
    const prompt =
`你是企业简历初筛官 + 求职教练。评估学生与目标岗位的匹配，并给出能提升“简历初筛命中率”的具体优化建议。

【${jdText}】

【学生简历/背景】
${profile}

只输出 JSON（无 markdown、无解释、字段简洁）：
{
 "overall": 0-100整数,
 "dimensions": [{"name":"技能匹配","score":0-100,"note":"≤16字"},{"name":"经验相关","score":0-100,"note":"≤16字"},{"name":"关键词覆盖","score":0-100,"note":"≤16字"},{"name":"教育背景","score":0-100,"note":"≤16字"}],
 "missingKeywords": ["对初筛/ATS重要但简历缺失的关键词", "...最多6个"],
 "suggestions": [{"title":"建议标题(≤8字)","detail":"具体怎么改(≤30字)"}, "...共3条"],
 "rewrites": [{"before":"原始要点(可据简历合理推断)","after":"优化后要点(含量化+岗位关键词)"}, "...最多2条"],
 "lift": "预计初筛命中率提升幅度，如 +15%~25%"
}`;
    try {
      const d = await callLLM(prompt);
      setDeep(d);
    } catch (e) {
      setErr("诊断失败，请重试。" + (e.message || ""));
    } finally { setDeepLoading(false); }
  }

  const css = `
    * { box-sizing: border-box; }
    .oc-btn { cursor:pointer; border:none; font-family:inherit; transition:all .15s ease; }
    .oc-btn:active { transform: translateY(1px); }
    .oc-primary { background:${C.teal}; color:#fff; font-weight:700; }
    .oc-primary:hover { background:${C.tealDeep}; }
    .oc-ghost { background:#fff; color:${C.ink}; border:1px solid ${C.line}; font-weight:600; }
    .oc-ghost:hover { border-color:${C.teal}; color:${C.tealDeep}; }
    .oc-card { background:${C.card}; border:1px solid ${C.line}; border-radius:16px; transition:all .18s ease; }
    .oc-job:hover { border-color:${C.teal}; box-shadow:0 8px 24px rgba(18,181,166,.10); transform:translateY(-2px); }
    .oc-fade { animation: ocf .5s ease both; }
    @keyframes ocf { from{opacity:0; transform:translateY(8px);} to{opacity:1; transform:none;} }
    .oc-bar { height:8px; border-radius:6px; background:${C.line}; overflow:hidden; }
    .oc-spin { width:42px;height:42px;border-radius:50%;border:4px solid ${C.tealSoft};border-top-color:${C.teal};animation:ocs 1s linear infinite; }
    @keyframes ocs { to { transform: rotate(360deg);} }
    textarea, input { font-family:inherit; }
    textarea:focus, input:focus { outline:none; border-color:${C.teal}; box-shadow:0 0 0 3px ${C.tealSoft}; }
    @media (max-width:640px){ .oc-grid2{grid-template-columns:1fr !important;} }
  `;

  const Header = () => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
      <div style={{ width: 40, height: 40, borderRadius: 11, background: C.navy,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="7" stroke={C.teal} strokeWidth="2.2" />
          <path d="M16 16l5 5" stroke={C.teal} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="11" cy="11" r="2.4" fill={C.teal} />
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 19, fontWeight: 800, color: C.ink, letterSpacing: ".5px" }}>Offer 捕手</div>
        <div style={{ fontSize: 12, color: C.muted }}>学生求职智能匹配 · 锁定高命中岗位</div>
      </div>
    </div>
  );

  const Steps = () => {
    const cur = view === "home" ? 0 : view === "deep" ? 2 : 1;
    const labels = ["录入档案", "智能匹配", "简历优化"];
    return (
      <div style={{ display: "flex", gap: 8, margin: "18px 0 24px" }}>
        {labels.map((l, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div className="oc-bar" style={{ background: i <= cur ? C.teal : C.line, height: 4 }} />
            <div style={{ fontSize: 11.5, marginTop: 7, fontWeight: i === cur ? 700 : 500,
              color: i <= cur ? C.tealDeep : C.muted }}>{i + 1}. {l}</div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily:
      '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif',
      color: C.ink, padding: "22px 16px 60px" }}>
      <style>{css}</style>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <Header />
        <Steps />

        {/* ============ HOME ============ */}
        {view === "home" && (
          <div className="oc-fade">
            <div className="oc-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>① 录入你的求职档案</div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>
                粘贴简历或自我介绍即可，智能体会据此从岗位库中筛选并排序最匹配的机会。
              </div>
              <textarea value={profile} onChange={(e) => setProfile(e.target.value)}
                placeholder="在此粘贴简历正文 / 教育背景 / 技能 / 项目经历……"
                style={{ width: "100%", minHeight: 150, padding: 14, fontSize: 13.5, lineHeight: 1.7,
                  border: `1px solid ${C.line}`, borderRadius: 12, resize: "vertical", color: C.ink }} />
              <div className="oc-grid2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <input value={dir} onChange={(e) => setDir(e.target.value)} placeholder="求职方向（如：大模型应用）"
                  style={{ padding: 12, fontSize: 13, border: `1px solid ${C.line}`, borderRadius: 10 }} />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="期望城市（可留空）"
                  style={{ padding: 12, fontSize: 13, border: `1px solid ${C.line}`, borderRadius: 10 }} />
              </div>
              {err && <div style={{ color: C.red, fontSize: 12.5, marginTop: 10 }}>{err}</div>}
              <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                <button className="oc-btn oc-primary" onClick={runMatch}
                  style={{ padding: "12px 22px", borderRadius: 11, fontSize: 14 }}>开始智能匹配 →</button>
                <button className="oc-btn oc-ghost" onClick={() => { setProfile(SAMPLE); setDir("大模型应用 / 算法工程师"); }}
                  style={{ padding: "12px 18px", borderRadius: 11, fontSize: 13.5 }}>载入示例简历</button>
              </div>
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 14, textAlign: "center" }}>
              岗位库内置 {JOBS.length} 个真实场景岗位 · 匹配与诊断均由 AI 实时推理
            </div>
          </div>
        )}

        {/* ============ MATCHING (loading) ============ */}
        {view === "matching" && (
          <div className="oc-card oc-fade" style={{ padding: 50, textAlign: "center" }}>
            <div className="oc-spin" style={{ margin: "0 auto 18px" }} />
            <div style={{ fontWeight: 700 }}>正在解析你的背景并逐一比对岗位……</div>
            <div style={{ fontSize: 12.5, color: C.muted, marginTop: 6 }}>评估技能、经验与岗位要求的契合度</div>
          </div>
        )}

        {/* ============ RESULTS ============ */}
        {view === "results" && (
          <div className="oc-fade">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                ② 为你匹配到 <span style={{ color: C.tealDeep }}>{matches.filter((m) => m.score >= 70).length}</span> 个高契合岗位
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="oc-btn oc-ghost" onClick={() => setShowCustom(true)} style={{ padding: "8px 14px", borderRadius: 9, fontSize: 12.5 }}>+ 粘贴心仪 JD 分析</button>
                <button className="oc-btn oc-ghost" onClick={() => setView("home")} style={{ padding: "8px 14px", borderRadius: 9, fontSize: 12.5 }}>← 修改档案</button>
              </div>
            </div>

            {showCustom && (
              <div className="oc-card" style={{ padding: 16, marginBottom: 14, borderColor: C.teal }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>粘贴你心仪岗位的 JD，针对性诊断简历</div>
                <textarea value={customJD} onChange={(e) => setCustomJD(e.target.value)}
                  placeholder="粘贴目标岗位的招聘要求……"
                  style={{ width: "100%", minHeight: 90, padding: 12, fontSize: 13, border: `1px solid ${C.line}`, borderRadius: 10, resize: "vertical" }} />
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button className="oc-btn oc-primary" style={{ padding: "9px 18px", borderRadius: 9, fontSize: 13 }}
                    onClick={() => { if (customJD.trim()) runDeep({ title: "自定义岗位", company: "" }, customJD); }}>诊断匹配度 →</button>
                  <button className="oc-btn oc-ghost" style={{ padding: "9px 14px", borderRadius: 9, fontSize: 13 }}
                    onClick={() => setShowCustom(false)}>收起</button>
                </div>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {matches.map((m, i) => {
                const j = jobById[m.id];
                return (
                  <div key={m.id} className="oc-card oc-job oc-fade" style={{ padding: 18, animationDelay: `${i * 60}ms` }}>
                    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <Ring value={m.score} label="匹配" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                          <div style={{ fontSize: 15.5, fontWeight: 700 }}>{j.title}</div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: C.tealDeep }}>{j.salary}</div>
                        </div>
                        <div style={{ fontSize: 12.5, color: C.muted, margin: "3px 0 9px" }}>{j.company} · {j.city}</div>
                        <div style={{ fontSize: 13, color: C.inkSoft, marginBottom: 10, lineHeight: 1.6 }}>{m.reason}</div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                          <Chip tone="teal">✓ {m.fit}</Chip>
                          {m.gap && <Chip tone="amber">补 {m.gap}</Chip>}
                          <button className="oc-btn oc-primary" onClick={() => runDeep(j)}
                            style={{ padding: "7px 14px", borderRadius: 9, fontSize: 12.5, marginLeft: "auto" }}>
                            匹配详情 & 优化简历 →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============ DEEP DIVE ============ */}
        {view === "deep" && (
          <div className="oc-fade">
            <button className="oc-btn oc-ghost" onClick={() => setView("results")} style={{ padding: "8px 14px", borderRadius: 9, fontSize: 12.5, marginBottom: 14 }}>← 返回岗位列表</button>
            <div className="oc-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 12.5, color: C.muted }}>③ 简历 × 岗位 诊断报告</div>
              <div style={{ fontSize: 17, fontWeight: 800, marginTop: 2 }}>{activeJob?.title}{activeJob?.company ? ` · ${activeJob.company}` : ""}</div>

              {deepLoading && (
                <div style={{ padding: "40px 0", textAlign: "center" }}>
                  <div className="oc-spin" style={{ margin: "0 auto 16px" }} />
                  <div style={{ fontWeight: 700 }}>正在以初筛官视角诊断你的简历……</div>
                  <div style={{ fontSize: 12.5, color: C.muted, marginTop: 6 }}>分析技能覆盖、关键词缺口与改写建议</div>
                </div>
              )}

              {!deepLoading && deep && (
                <div>
                  {/* overall */}
                  <div style={{ display: "flex", gap: 18, alignItems: "center", margin: "18px 0 22px",
                    padding: 16, background: C.bg, borderRadius: 14 }}>
                    <Ring value={deep.overall} size={84} stroke={9} label="综合匹配" />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>初筛命中率预计提升</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: C.teal }}>{deep.lift || "—"}</div>
                      <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>按下方建议优化简历后</div>
                    </div>
                  </div>

                  {/* dimensions */}
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>匹配度拆解</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
                    {(deep.dimensions || []).map((d, i) => (
                      <div key={i}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                          <span style={{ fontWeight: 600 }}>{d.name} <span style={{ color: C.muted, fontWeight: 400 }}>· {d.note}</span></span>
                          <span style={{ fontWeight: 700, color: d.score >= 80 ? C.tealDeep : d.score >= 60 ? "#B96A1F" : C.red }}>{d.score}</span>
                        </div>
                        <div className="oc-bar">
                          <div style={{ width: `${d.score}%`, height: "100%",
                            background: d.score >= 80 ? C.teal : d.score >= 60 ? C.amber : C.red,
                            transition: "width .8s ease" }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* missing keywords */}
                  {deep.missingKeywords?.length > 0 && (
                    <div style={{ marginBottom: 22 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>初筛缺失关键词</div>
                      <div style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}>HR / ATS 系统常据此筛选，建议自然地补进简历</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {deep.missingKeywords.map((k, i) => <Chip key={i} tone="amber">{k}</Chip>)}
                      </div>
                    </div>
                  )}

                  {/* suggestions */}
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>简历优化建议</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
                    {(deep.suggestions || []).map((s, i) => (
                      <div key={i} style={{ display: "flex", gap: 12, padding: 14, background: C.tealSoft, borderRadius: 12 }}>
                        <div style={{ width: 24, height: 24, borderRadius: 7, background: C.teal, color: "#fff",
                          fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.navy }}>{s.title}</div>
                          <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 3, lineHeight: 1.6 }}>{s.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* rewrites */}
                  {deep.rewrites?.length > 0 && (
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>要点改写示范（前 → 后）</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {deep.rewrites.map((r, i) => (
                          <div key={i} className="oc-card" style={{ padding: 0, overflow: "hidden" }}>
                            <div style={{ padding: 12, borderBottom: `1px solid ${C.line}`, background: "#FBFCFD" }}>
                              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.muted, marginBottom: 4 }}>改前</div>
                              <div style={{ fontSize: 13, color: C.inkSoft, textDecoration: "line-through", textDecorationColor: C.line }}>{r.before}</div>
                            </div>
                            <div style={{ padding: 12 }}>
                              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.tealDeep, marginBottom: 4 }}>改后</div>
                              <div style={{ fontSize: 13, color: C.ink, fontWeight: 500 }}>{r.after}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {err && <div style={{ color: C.red, fontSize: 12.5, marginTop: 14 }}>{err}</div>}
                </div>
              )}

              {!deepLoading && !deep && err && (
                <div style={{ padding: "30px 0", textAlign: "center" }}>
                  <div style={{ color: C.red, fontSize: 13, marginBottom: 12 }}>{err}</div>
                  <button className="oc-btn oc-primary" style={{ padding: "10px 18px", borderRadius: 9 }}
                    onClick={() => runDeep(activeJob, activeJob?.title === "自定义岗位" ? customJD : null)}>重试</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
