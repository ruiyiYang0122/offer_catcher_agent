import React, { useState, useMemo } from "react";

/* ============================================================
   Offer 捕手 · 学生求职匹配智能体
   - 岗位库覆盖多领域（AI/数据/语言/教育/运营/市场/人力/财务/设计/销售/咨询…）
   - 匹配：只挑真正合适的岗位（最多 8 个），不相关的不硬凑
   - 每张卡片可深链到 BOSS 直聘真实在招岗位
   - 部署后由 /api/llm 代理推理；在 Claude.ai 预览时自动回退到内置接口
   ============================================================ */

const C = {
  bg: "#F4F6F8", ink: "#0B1F2A", inkSoft: "#3A4A57", muted: "#6B7C89",
  line: "#E2E8EC", card: "#FFFFFF", teal: "#12B5A6", tealDeep: "#0E8C81",
  tealSoft: "#E7F7F5", amber: "#F0913A", amberSoft: "#FDF0E2", red: "#E2574C", navy: "#0E2A3B",
};

const SAMPLE = `教育背景：英国某大学计算机科学硕士（一年制，AI方向），已获剑桥大学 MPhil offer；本科为中外合办双学位，计算机科学。
技能：Python、PyTorch、LangChain；熟悉大模型应用开发、多智能体系统、RAG 检索增强、Prompt 工程；了解 SFT/LoRA 微调、向量数据库。
项目：① 异构多智能体金融反欺诈系统（毕业论文）；② 关键词路由的 RAG 语音问答系统。
实习：一段算法相关实习。语言：中英文流利。求职方向：大模型应用 / 算法工程师。`;

// 城市 → BOSS 直聘城市编码（其余回退到「全国」100010000）
const CITY_CODE = {
  北京: "101010100", 上海: "101020100", 广州: "101280100", 深圳: "101280600",
  杭州: "101210100", 成都: "101270100", 南京: "101190100", 武汉: "101200100", 西安: "101110100",
};
function bossUrl(title, city) {
  const q = (title || "").replace(/[（(].*?[)）]/g, "").trim();
  const code = CITY_CODE[city] || "100010000";
  return `https://www.zhipin.com/web/geek/job?query=${encodeURIComponent(q)}&city=${code}`;
}

const JOBS = [
  // —— AI / 数据 / 研发 / 产品 ——
  { id: "T1", title: "大模型应用算法工程师", company: "某 AI 独角兽", city: "北京", salary: "30–55K", field: "AI", must: ["LLM 应用经验", "RAG/Agent 架构", "Python 工程"], plus: ["多智能体系统", "SFT/LoRA 微调", "开源项目"], jd: "大模型业务落地，设计 RAG 与多智能体工作流。" },
  { id: "T2", title: "风控/反欺诈算法工程师", company: "某头部支付公司", city: "上海", salary: "28–50K", field: "算法", must: ["机器学习建模", "风控/反欺诈经验", "特征工程"], plus: ["图算法", "实时风控", "金融科技背景"], jd: "搭建欺诈识别模型与实时风控策略。" },
  { id: "T3", title: "数据分析师", company: "某互联网公司", city: "深圳", salary: "18–32K", field: "数据", must: ["SQL", "业务分析与洞察", "数据可视化"], plus: ["Python 分析", "A/B 实验", "BI 工具"], jd: "经营数据分析、看板搭建与商业洞察。" },
  { id: "T4", title: "后端开发工程师", company: "某 SaaS 公司", city: "成都", salary: "20–38K", field: "研发", must: ["后端工程能力", "Web 框架与数据库", "接口设计"], plus: ["微服务", "云原生", "高并发"], jd: "核心服务端研发与 API 设计。" },
  { id: "T5", title: "算法产品经理（AI）", company: "某大模型公司", city: "北京", salary: "25–45K", field: "产品", must: ["懂 AI 能力边界", "需求与方案设计", "跨团队沟通"], plus: ["技术背景", "B 端落地", "数据驱动"], jd: "定义 AI 产品形态，推动落地。" },
  { id: "T6", title: "数据产品经理", company: "某互联网公司", city: "杭州", salary: "20–38K", field: "产品", must: ["数据指标体系", "需求分析", "SQL 基础"], plus: ["埋点设计", "BI 工具", "业务理解"], jd: "负责数据产品与指标平台建设。" },
  // —— 语言 ——
  { id: "L1", title: "英语翻译/本地化专员", company: "某出海企业", city: "上海", salary: "12–22K", field: "语言", must: ["英语专八或雅思 7+", "中英笔译", "术语与本地化"], plus: ["CAT 工具", "第二外语", "行业翻译经验"], jd: "产品与文档中英翻译与本地化。" },
  { id: "L2", title: "英语口译/会议传译", company: "某会议服务公司", city: "北京", salary: "按场计酬", field: "语言", must: ["口译能力强", "反应快", "双语流利"], plus: ["会议口译经验", "专业领域背景", "第二外语"], jd: "承接会议、商务谈判口译。" },
  { id: "L3", title: "日语翻译/商务专员", company: "某日企", city: "上海", salary: "10–20K", field: "语言", must: ["日语 N1", "中日互译", "商务沟通"], plus: ["英语良好", "制造业背景", "驻外意愿"], jd: "负责日方对接、文件翻译与协调。" },
  { id: "L4", title: "海外内容本地化编辑", company: "某游戏公司", city: "广州", salary: "12–22K", field: "语言", must: ["英语母语级", "文案润色", "文化适配"], plus: ["游戏/影视背景", "多语种", "LQA 经验"], jd: "出海内容的本地化与文案审校。" },
  { id: "L5", title: "英语海外客服/支持", company: "某跨境公司", city: "深圳", salary: "8–15K", field: "语言", must: ["英语读写流利", "沟通耐心", "客户服务"], plus: ["小语种", "跨时区工作", "工单系统"], jd: "负责海外客户邮件/在线支持。" },
  { id: "L6", title: "外语教研/编辑", company: "某教育出版", city: "北京", salary: "10–18K", field: "语言", must: ["外语功底扎实", "教研与编写", "严谨"], plus: ["语言学背景", "出版经验", "命题能力"], jd: "负责外语教材与试题研发。" },
  // —— 教育 ——
  { id: "E1", title: "雅思/托福英语老师", company: "某留学机构", city: "杭州", salary: "12–25K", field: "教育", must: ["英语功底扎实", "授课表达", "亲和力"], plus: ["雅思/托福高分", "教学经验", "课程设计"], jd: "雅思托福教学与学员提分。" },
  { id: "E2", title: "学科辅导老师", company: "某教育公司", city: "武汉", salary: "8–18K", field: "教育", must: ["学科扎实", "沟通表达", "耐心负责"], plus: ["教师资格证", "带班经验", "名校背景"], jd: "中小学学科辅导与学情跟踪。" },
  { id: "E3", title: "课程顾问/学习规划师", company: "某教培机构", city: "成都", salary: "6–15K+提成", field: "教育", must: ["沟通亲和", "需求挖掘", "目标感"], plus: ["教育行业经验", "销售意识", "抗压"], jd: "为学员提供课程咨询与学习规划。" },
  { id: "E4", title: "在线课程运营", company: "某在线教育", city: "北京", salary: "8–16K", field: "教育", must: ["课程运营", "用户社群", "数据复盘"], plus: ["内容策划", "直播经验", "教育背景"], jd: "负责课程上线、社群与转化。" },
  { id: "E5", title: "留学申请顾问", company: "某留学中介", city: "上海", salary: "8–18K", field: "教育", must: ["留学流程熟悉", "英文写作", "沟通"], plus: ["海外留学背景", "文书功底", "案例积累"], jd: "负责选校、文书与申请规划。" },
  { id: "E6", title: "教研/课程设计", company: "某素质教育", city: "南京", salary: "8–16K", field: "教育", must: ["课程开发", "教学逻辑", "文案"], plus: ["学科背景", "教具设计", "试讲能力"], jd: "负责课程体系与教案研发。" },
  // —— 运营 ——
  { id: "O1", title: "新媒体运营", company: "某消费品牌", city: "上海", salary: "8–18K", field: "运营", must: ["内容策划与文案", "平台运营", "数据复盘"], plus: ["短视频剪辑", "爆款经验", "审美"], jd: "小红书/抖音账号内容与增长。" },
  { id: "O2", title: "用户运营", company: "某互联网公司", city: "深圳", salary: "10–20K", field: "运营", must: ["用户分层与增长", "活动策划", "数据分析"], plus: ["社群运营", "A/B 实验", "SQL"], jd: "负责用户生命周期与活跃留存。" },
  { id: "O3", title: "内容运营", company: "某社区平台", city: "北京", salary: "8–16K", field: "运营", must: ["选题与编辑", "内容生态", "数据敏感"], plus: ["垂直领域", "创作者关系", "审核经验"], jd: "负责内容生产、分发与质量。" },
  { id: "O4", title: "电商运营（国内）", company: "某品牌电商", city: "杭州", salary: "8–18K", field: "运营", must: ["店铺运营", "活动与上新", "数据分析"], plus: ["直播电商", "投放", "供应链协同"], jd: "负责天猫/抖音店铺运营。" },
  { id: "O5", title: "跨境电商运营（英语）", company: "某跨境电商", city: "深圳", salary: "12–25K", field: "运营", must: ["英语读写流利", "平台运营", "数据分析"], plus: ["选品", "广告投放", "海外市场"], jd: "海外平台店铺运营与推广。" },
  { id: "O6", title: "活动运营", company: "某互联网公司", city: "武汉", salary: "8–15K", field: "运营", must: ["活动策划执行", "跨部门协调", "复盘"], plus: ["文案", "预算管理", "数据分析"], jd: "负责线上线下活动策划与落地。" },
  // —— 市场 ——
  { id: "M1", title: "市场营销专员", company: "某品牌公司", city: "北京", salary: "8–16K", field: "市场", must: ["活动策划与执行", "文案能力", "沟通协调"], plus: ["投放经验", "数据分析", "设计基础"], jd: "品牌活动策划执行与渠道推广。" },
  { id: "M2", title: "品牌策划", company: "某消费公司", city: "上海", salary: "10–20K", field: "市场", must: ["品牌策略", "创意文案", "项目管理"], plus: ["campaign 经验", "美学", "媒介"], jd: "负责品牌定位与 campaign 策划。" },
  { id: "M3", title: "数字营销/投放专员", company: "某广告公司", city: "广州", salary: "10–20K", field: "市场", must: ["信息流/SEM 投放", "数据分析", "ROI 优化"], plus: ["巨量/腾讯广告", "创意测试", "建模"], jd: "负责广告投放与效果优化。" },
  { id: "M4", title: "公关/媒介专员", company: "某公关公司", city: "北京", salary: "8–16K", field: "市场", must: ["媒体关系", "稿件撰写", "危机意识"], plus: ["资源积累", "活动执行", "英语"], jd: "负责媒体沟通、稿件与活动。" },
  { id: "M5", title: "市场调研/分析", company: "某咨询/快消", city: "上海", salary: "10–20K", field: "市场", must: ["问卷与访谈设计", "数据分析", "报告撰写"], plus: ["SPSS/Python", "行业研究", "英语"], jd: "负责市场与消费者研究。" },
  { id: "M6", title: "品牌/市场管培生", company: "某快消公司", city: "广州", salary: "8–14K", field: "市场", must: ["本科以上", "学习执行力", "沟通"], plus: ["实习经历", "英语", "数据意识"], jd: "轮岗培养市场与品牌方向。" },
  // —— 人力 ——
  { id: "H1", title: "招聘专员（HR）", company: "某成长型公司", city: "深圳", salary: "8–15K", field: "人力", must: ["沟通与识人", "渠道与流程", "细致"], plus: ["招聘经验", "心理学/管理背景", "数据意识"], jd: "简历筛选、面试安排与寻访。" },
  { id: "H2", title: "HRBP", company: "某互联网公司", city: "北京", salary: "12–25K", field: "人力", must: ["业务理解", "员工关系", "组织发展"], plus: ["大厂经验", "数据分析", "英语"], jd: "支撑业务线人力策略与落地。" },
  { id: "H3", title: "培训发展专员", company: "某企业", city: "杭州", salary: "8–16K", field: "人力", must: ["课程组织", "表达与设计", "项目管理"], plus: ["TTT", "学习平台", "心理学"], jd: "负责员工培训与发展项目。" },
  { id: "H4", title: "薪酬绩效专员", company: "某公司", city: "上海", salary: "10–18K", field: "人力", must: ["薪酬绩效体系", "Excel 建模", "严谨"], plus: ["HR 数据分析", "制度设计", "英语"], jd: "负责薪酬核算与绩效管理。" },
  { id: "H5", title: "校园招聘专员", company: "某大厂", city: "成都", salary: "8–15K", field: "人力", must: ["活动组织", "沟通表达", "抗压"], plus: ["雇主品牌", "高校资源", "数据"], jd: "负责校招活动、宣讲与流程。" },
  { id: "H6", title: "人事行政专员", company: "某公司", city: "南京", salary: "6–12K", field: "人力", must: ["人事流程", "文档管理", "细致负责"], plus: ["社保公积金", "多任务", "英语"], jd: "负责入离职、考勤与行政事务。" },
  // —— 财务 ——
  { id: "F1", title: "财务/会计", company: "某企业", city: "成都", salary: "7–14K", field: "财务", must: ["财务会计基础", "报表与凭证", "严谨"], plus: ["CPA/初级证", "ERP 系统", "税务知识"], jd: "日常核算、报表与凭证处理。" },
  { id: "F2", title: "财务分析师（FP&A）", company: "某公司", city: "上海", salary: "12–25K", field: "财务", must: ["财务建模", "预算分析", "Excel 精通"], plus: ["CPA/CFA", "BI 工具", "英语"], jd: "负责经营分析、预算与预测。" },
  { id: "F3", title: "审计专员", company: "某会计师事务所", city: "北京", salary: "8–18K", field: "财务", must: ["审计流程", "凭证核查", "严谨细致"], plus: ["CPA 进度", "英语", "出差意愿"], jd: "负责财务报表审计与底稿。" },
  { id: "F4", title: "税务专员", company: "某企业", city: "深圳", salary: "8–16K", field: "财务", must: ["税务申报", "政策理解", "细心"], plus: ["税务师", "筹划经验", "ERP"], jd: "负责纳税申报与税务合规。" },
  { id: "F5", title: "出纳/资金专员", company: "某公司", city: "武汉", salary: "5–10K", field: "财务", must: ["资金收付", "票据管理", "严谨"], plus: ["银企对接", "ERP", "细致"], jd: "负责出纳、资金与票据管理。" },
  { id: "F6", title: "投融资分析师", company: "某投资机构", city: "北京", salary: "15–35K", field: "财务", must: ["财务建模", "行业研究", "估值"], plus: ["CFA", "英语", "名校背景"], jd: "负责项目尽调、估值与投后。" },
  // —— 设计 ——
  { id: "D1", title: "平面/视觉设计师", company: "某品牌公司", city: "杭州", salary: "8–18K", field: "设计", must: ["PS/AI", "视觉表达", "审美"], plus: ["品牌经验", "动效", "作品集"], jd: "品牌视觉、海报与物料设计。" },
  { id: "D2", title: "UI/UX 设计师", company: "某互联网公司", city: "北京", salary: "12–25K", field: "设计", must: ["界面设计", "Figma", "交互思维"], plus: ["用户研究", "设计系统", "前端了解"], jd: "产品界面与交互设计。" },
  { id: "D3", title: "电商视觉设计师", company: "某电商公司", city: "广州", salary: "8–16K", field: "设计", must: ["详情页/banner 设计", "PS", "转化意识"], plus: ["C4D", "摄影", "大促经验"], jd: "负责店铺视觉与活动设计。" },
  { id: "D4", title: "品牌/插画设计师", company: "某文创公司", city: "上海", salary: "8–18K", field: "设计", must: ["插画功底", "风格表现", "创意"], plus: ["IP 设计", "手绘", "动效"], jd: "负责 IP、插画与品牌延展。" },
  { id: "D5", title: "动效/视频设计师", company: "某 MCN", city: "深圳", salary: "10–20K", field: "设计", must: ["AE/PR", "剪辑", "节奏感"], plus: ["C4D", "拍摄", "短视频经验"], jd: "负责短视频与动效制作。" },
  { id: "D6", title: "用户研究员", company: "某互联网公司", city: "杭州", salary: "12–22K", field: "设计", must: ["用研方法", "访谈与问卷", "洞察"], plus: ["数据分析", "心理学背景", "报告"], jd: "负责用户研究与体验洞察。" },
  // —— 销售 ——
  { id: "S1", title: "外贸业务员", company: "某外贸公司", city: "广州", salary: "8–20K+提成", field: "销售", must: ["英语沟通", "客户开发与跟进", "抗压"], plus: ["展会经验", "第二外语", "供应链"], jd: "开发维护海外客户，询盘到成交。" },
  { id: "S2", title: "销售代表（B2B）", company: "某科技公司", city: "深圳", salary: "6–15K+提成", field: "销售", must: ["沟通与谈判", "客户开发", "目标感抗压"], plus: ["行业资源", "英语", "大客户经验"], jd: "客户开发、商务洽谈与业绩达成。" },
  { id: "S3", title: "大客户经理（KA）", company: "某企业", city: "上海", salary: "12–30K+提成", field: "销售", must: ["大客户管理", "方案销售", "关系维护"], plus: ["行业经验", "招投标", "英语"], jd: "负责重点客户开发与维护。" },
  { id: "S4", title: "渠道/招商经理", company: "某品牌公司", city: "成都", salary: "8–18K+提成", field: "销售", must: ["渠道开发", "谈判", "区域管理"], plus: ["快消/连锁经验", "数据分析", "驾照"], jd: "负责渠道拓展与经销商管理。" },
  { id: "S5", title: "课程/教育销售", company: "某教培机构", city: "武汉", salary: "6–15K+提成", field: "销售", must: ["沟通亲和", "需求挖掘", "抗压"], plus: ["教育行业", "电话销售", "目标感"], jd: "负责课程咨询与签约转化。" },
  { id: "S6", title: "SaaS 销售/BD", company: "某 SaaS 公司", city: "北京", salary: "8–20K+提成", field: "销售", must: ["B 端销售", "解决方案", "商务拓展"], plus: ["SaaS 经验", "行业资源", "英语"], jd: "负责企业客户拓展与签约。" },
  // —— 咨询 ——
  { id: "C1", title: "商业分析师/咨询顾问", company: "某咨询公司", city: "上海", salary: "15–30K", field: "咨询", must: ["结构化思维", "Excel/PPT", "商业敏感"], plus: ["名校背景", "行业研究", "英语"], jd: "行业研究、数据分析与咨询交付。" },
  { id: "C2", title: "战略分析师", company: "某集团战投", city: "北京", salary: "18–35K", field: "咨询", must: ["战略框架", "财务/行业分析", "逻辑"], plus: ["咨询/投行背景", "英语", "建模"], jd: "负责战略研究与项目分析。" },
  { id: "C3", title: "管理培训生（综合）", company: "某零售集团", city: "广州", salary: "8–15K", field: "咨询", must: ["本科以上", "学习执行力", "沟通"], plus: ["学生干部", "实习经历", "英语"], jd: "轮岗培养，覆盖多条业务线。" },
  { id: "C4", title: "行业研究员", company: "某研究机构", city: "深圳", salary: "12–25K", field: "咨询", must: ["信息检索", "报告撰写", "逻辑表达"], plus: ["垂直行业", "英语", "数据分析"], jd: "负责行业研究与报告产出。" },
  { id: "C5", title: "项目管理（PMO）", company: "某企业", city: "杭州", salary: "12–24K", field: "咨询", must: ["项目计划与跟进", "跨部门协调", "文档"], plus: ["PMP", "数据分析", "英语"], jd: "负责项目推进、风险与交付。" },
  { id: "C6", title: "数据/商业分析（BA）", company: "某互联网公司", city: "成都", salary: "12–22K", field: "咨询", must: ["SQL", "业务建模", "可视化"], plus: ["Python", "A/B 实验", "行业理解"], jd: "负责业务分析与决策支持。" },
];

/* ---------------- LLM 调用（代理优先，沙箱回退） ---------------- */
function extractJSON(text) {
  let t = (text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
  const a = t.indexOf("["), o = t.indexOf("{");
  let start = a === -1 ? o : o === -1 ? a : Math.min(a, o);
  if (start === -1) throw new Error("no json");
  t = t.slice(start);
  for (let end = t.length; end > 0; end--) {
    try { return JSON.parse(t.slice(0, end)); } catch (e) {}
  }
  throw new Error("parse failed");
}
async function rawComplete(prompt) {
  // 1) 自托管后端代理（部署到 Vercel 后生效，密钥在服务端）
  try {
    const res = await fetch("/api/llm", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.text === "string" && data.text.trim()) return data.text;
      if (data && data.error) throw new Error(data.error);
    }
    throw new Error("proxy-unavailable");
  } catch (e) {
    // 2) 回退：Claude.ai 预览环境内置接口（部署环境不会走到这里）
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1024, messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) throw new Error("API " + res.status);
    const data = await res.json();
    return (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("");
  }
}
async function callLLM(prompt) { return extractJSON(await rawComplete(prompt)); }

/* ---------------- 组件 ---------------- */
function Ring({ value = 0, size = 64, stroke = 7, label }) {
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value)), off = circ * (1 - v / 100);
  const color = v >= 80 ? C.teal : v >= 60 ? C.amber : C.red;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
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
  const m = { teal: { bg: C.tealSoft, fg: C.tealDeep }, amber: { bg: C.amberSoft, fg: "#B96A1F" }, ghost: { bg: "#EEF2F4", fg: C.inkSoft } }[tone];
  return <span style={{ background: m.bg, color: m.fg, fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>{children}</span>;
}

export default function App() {
  const [view, setView] = useState("home");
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
`你是资深校园招聘顾问。下面是一名学生的求职档案，以及一个覆盖多领域的岗位库。请只挑出与该学生背景、专长真正契合的岗位，按匹配度排序。

要求：
- 跨专业、明显不相关的岗位不要硬凑进来；只返回合适的，最多 8 个。
- 匹配分要反映真实契合度（高度契合 80+，可考虑 60–79，勉强或不相关的直接不返回）。
- 必须严格从下方岗位库的 id 中选择。

【学生档案】
方向偏好：${dir || "未填写"} ｜ 期望城市：${city || "不限"}
背景/简历：
${profile}

【岗位库】
${JOBS.map((j) => `${j.id} | ${j.title}（${j.field}）要求：${j.must.join("、")}`).join("\n")}

只输出 JSON 数组（无解释、无 markdown），每个元素：
{"id":"岗位id","score":0-100整数,"fit":"最匹配的一点(≤10字)","gap":"最大缺口(≤10字)","reason":"一句话推荐(≤25字)"}
按 score 从高到低排序。`;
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
    setActiveJob(job); setDeep(null); setDeepLoading(true); setErr(""); setView("deep");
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
      setDeep(await callLLM(prompt));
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
    textarea:focus, input:focus { outline:none; border-color:${C.teal}; box-shadow:0 0 0 3px ${C.tealSoft}; }
    a.oc-link { text-decoration:none; }
    @media (max-width:640px){ .oc-grid2{grid-template-columns:1fr !important;} }
  `;

  const Header = () => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
      <div style={{ width: 40, height: 40, borderRadius: 11, background: C.navy, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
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
            <div style={{ fontSize: 11.5, marginTop: 7, fontWeight: i === cur ? 700 : 500, color: i <= cur ? C.tealDeep : C.muted }}>{i + 1}. {l}</div>
          </div>
        ))}
      </div>
    );
  };
  const BossLink = ({ job, small }) => (
    <a className="oc-link" href={bossUrl(job.title, job.city)} target="_blank" rel="noopener noreferrer">
      <button className="oc-btn oc-ghost" style={{ padding: small ? "7px 12px" : "9px 14px", borderRadius: 9, fontSize: small ? 12.5 : 13 }}>查看真实岗位 ↗</button>
    </a>
  );

  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif', color: C.ink, padding: "22px 16px 60px" }}>
      <style>{css}</style>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <Header />
        <Steps />

        {view === "home" && (
          <div className="oc-fade">
            <div className="oc-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>① 录入你的求职档案</div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>粘贴简历或自我介绍即可。岗位库覆盖多领域，智能体只会推荐与你背景真正契合的岗位。</div>
              <textarea value={profile} onChange={(e) => setProfile(e.target.value)} placeholder="在此粘贴简历正文 / 教育背景 / 技能 / 项目经历……"
                style={{ width: "100%", minHeight: 150, padding: 14, fontSize: 13.5, lineHeight: 1.7, border: `1px solid ${C.line}`, borderRadius: 12, resize: "vertical", color: C.ink }} />
              <div className="oc-grid2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <input value={dir} onChange={(e) => setDir(e.target.value)} placeholder="求职方向（可留空）" style={{ padding: 12, fontSize: 13, border: `1px solid ${C.line}`, borderRadius: 10 }} />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="期望城市（可留空）" style={{ padding: 12, fontSize: 13, border: `1px solid ${C.line}`, borderRadius: 10 }} />
              </div>
              {err && <div style={{ color: C.red, fontSize: 12.5, marginTop: 10 }}>{err}</div>}
              <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                <button className="oc-btn oc-primary" onClick={runMatch} style={{ padding: "12px 22px", borderRadius: 11, fontSize: 14 }}>开始智能匹配 →</button>
                <button className="oc-btn oc-ghost" onClick={() => { setProfile(SAMPLE); setDir("大模型应用 / 算法工程师"); }} style={{ padding: "12px 18px", borderRadius: 11, fontSize: 13.5 }}>载入示例简历</button>
              </div>
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 14, textAlign: "center" }}>岗位库覆盖 {JOBS.length} 个跨领域岗位 · 匹配与诊断均由 AI 实时推理</div>
          </div>
        )}

        {view === "matching" && (
          <div className="oc-card oc-fade" style={{ padding: 50, textAlign: "center" }}>
            <div className="oc-spin" style={{ margin: "0 auto 18px" }} />
            <div style={{ fontWeight: 700 }}>正在解析你的背景并比对岗位库……</div>
            <div style={{ fontSize: 12.5, color: C.muted, marginTop: 6 }}>只挑出真正契合的岗位</div>
          </div>
        )}

        {view === "results" && (
          <div className="oc-fade">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>② 为你筛出 <span style={{ color: C.tealDeep }}>{matches.length}</span> 个契合岗位{matches.filter((m) => m.score >= 80).length > 0 && <span style={{ fontSize: 12.5, color: C.muted, fontWeight: 500 }}>（其中 {matches.filter((m) => m.score >= 80).length} 个高度契合）</span>}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="oc-btn oc-ghost" onClick={() => setShowCustom(true)} style={{ padding: "8px 14px", borderRadius: 9, fontSize: 12.5 }}>+ 粘贴心仪 JD 分析</button>
                <button className="oc-btn oc-ghost" onClick={() => setView("home")} style={{ padding: "8px 14px", borderRadius: 9, fontSize: 12.5 }}>← 修改档案</button>
              </div>
            </div>

            {showCustom && (
              <div className="oc-card" style={{ padding: 16, marginBottom: 14, borderColor: C.teal }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>粘贴你心仪岗位的 JD，针对性诊断简历</div>
                <textarea value={customJD} onChange={(e) => setCustomJD(e.target.value)} placeholder="粘贴目标岗位的招聘要求……"
                  style={{ width: "100%", minHeight: 90, padding: 12, fontSize: 13, border: `1px solid ${C.line}`, borderRadius: 10, resize: "vertical" }} />
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button className="oc-btn oc-primary" style={{ padding: "9px 18px", borderRadius: 9, fontSize: 13 }} onClick={() => { if (customJD.trim()) runDeep({ title: "自定义岗位", company: "" }, customJD); }}>诊断匹配度 →</button>
                  <button className="oc-btn oc-ghost" style={{ padding: "9px 14px", borderRadius: 9, fontSize: 13 }} onClick={() => setShowCustom(false)}>收起</button>
                </div>
              </div>
            )}

            {matches.length === 0 && <div className="oc-card" style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>没有从岗位库中找到足够契合的岗位。可尝试补充简历信息，或粘贴心仪 JD 单独诊断。</div>}

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {matches.map((m, i) => {
                const j = jobById[m.id];
                return (
                  <div key={m.id} className="oc-card oc-job oc-fade" style={{ padding: 18, animationDelay: `${i * 50}ms` }}>
                    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <Ring value={m.score} label="匹配" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                          <div style={{ fontSize: 15.5, fontWeight: 700 }}>{j.title}</div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: C.tealDeep }}>{j.salary}</div>
                        </div>
                        <div style={{ fontSize: 12.5, color: C.muted, margin: "3px 0 9px" }}>{j.company} · {j.city} · {j.field}</div>
                        <div style={{ fontSize: 13, color: C.inkSoft, marginBottom: 10, lineHeight: 1.6 }}>{m.reason}</div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                          <Chip tone="teal">✓ {m.fit}</Chip>
                          {m.gap && <Chip tone="amber">补 {m.gap}</Chip>}
                          <div style={{ display: "flex", gap: 8, marginLeft: "auto", flexWrap: "wrap" }}>
                            <BossLink job={j} small />
                            <button className="oc-btn oc-primary" onClick={() => runDeep(j)} style={{ padding: "7px 14px", borderRadius: 9, fontSize: 12.5 }}>优化简历 →</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === "deep" && (
          <div className="oc-fade">
            <button className="oc-btn oc-ghost" onClick={() => setView("results")} style={{ padding: "8px 14px", borderRadius: 9, fontSize: 12.5, marginBottom: 14 }}>← 返回岗位列表</button>
            <div className="oc-card" style={{ padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: 12.5, color: C.muted }}>③ 简历 × 岗位 诊断报告</div>
                  <div style={{ fontSize: 17, fontWeight: 800, marginTop: 2 }}>{activeJob?.title}{activeJob?.company ? ` · ${activeJob.company}` : ""}</div>
                </div>
                {activeJob?.city && <BossLink job={activeJob} />}
              </div>

              {deepLoading && (
                <div style={{ padding: "40px 0", textAlign: "center" }}>
                  <div className="oc-spin" style={{ margin: "0 auto 16px" }} />
                  <div style={{ fontWeight: 700 }}>正在以初筛官视角诊断你的简历……</div>
                  <div style={{ fontSize: 12.5, color: C.muted, marginTop: 6 }}>分析技能覆盖、关键词缺口与改写建议</div>
                </div>
              )}

              {!deepLoading && deep && (
                <div>
                  <div style={{ display: "flex", gap: 18, alignItems: "center", margin: "18px 0 22px", padding: 16, background: C.bg, borderRadius: 14 }}>
                    <Ring value={deep.overall} size={84} stroke={9} label="综合匹配" />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>初筛命中率预计提升</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: C.teal }}>{deep.lift || "—"}</div>
                      <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>按下方建议优化简历后</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>匹配度拆解</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
                    {(deep.dimensions || []).map((d, i) => (
                      <div key={i}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                          <span style={{ fontWeight: 600 }}>{d.name} <span style={{ color: C.muted, fontWeight: 400 }}>· {d.note}</span></span>
                          <span style={{ fontWeight: 700, color: d.score >= 80 ? C.tealDeep : d.score >= 60 ? "#B96A1F" : C.red }}>{d.score}</span>
                        </div>
                        <div className="oc-bar"><div style={{ width: `${d.score}%`, height: "100%", background: d.score >= 80 ? C.teal : d.score >= 60 ? C.amber : C.red, transition: "width .8s ease" }} /></div>
                      </div>
                    ))}
                  </div>

                  {deep.missingKeywords?.length > 0 && (
                    <div style={{ marginBottom: 22 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>初筛缺失关键词</div>
                      <div style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}>HR / ATS 系统常据此筛选，建议自然地补进简历</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{deep.missingKeywords.map((k, i) => <Chip key={i} tone="amber">{k}</Chip>)}</div>
                    </div>
                  )}

                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>简历优化建议</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
                    {(deep.suggestions || []).map((s, i) => (
                      <div key={i} style={{ display: "flex", gap: 12, padding: 14, background: C.tealSoft, borderRadius: 12 }}>
                        <div style={{ width: 24, height: 24, borderRadius: 7, background: C.teal, color: "#fff", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.navy }}>{s.title}</div>
                          <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 3, lineHeight: 1.6 }}>{s.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>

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
                </div>
              )}

              {!deepLoading && !deep && err && (
                <div style={{ padding: "30px 0", textAlign: "center" }}>
                  <div style={{ color: C.red, fontSize: 13, marginBottom: 12 }}>{err}</div>
                  <button className="oc-btn oc-primary" style={{ padding: "10px 18px", borderRadius: 9 }} onClick={() => runDeep(activeJob, activeJob?.title === "自定义岗位" ? customJD : null)}>重试</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
