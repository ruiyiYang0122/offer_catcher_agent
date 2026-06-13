// api/llm.js — 后端代理（Vercel Serverless Function）
// 作用：把前端请求转发给「OpenAI 兼容」的大模型接口，API key 只存在于服务端环境变量，
// 前端永远拿不到 key。换供应商只需改 Vercel 环境变量，无需改代码。
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "只接受 POST" });
    return;
  }

  const BASE = process.env.LLM_BASE_URL || "https://api.deepseek.com"; // 国内可直连
  const MODEL = process.env.LLM_MODEL || "deepseek-v4-flash";
  const KEY = process.env.LLM_API_KEY;

  if (!KEY) {
    res.status(500).json({ error: "服务端未配置 LLM_API_KEY 环境变量" });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const prompt = body.prompt || "";

    const upstream = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 1400,
      }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      res.status(502).json({ error: `上游错误 ${upstream.status}`, detail: detail.slice(0, 400) });
      return;
    }

    const data = await upstream.json();
    const text = data?.choices?.[0]?.message?.content || "";
    res.status(200).json({ text });
  } catch (e) {
    res.status(500).json({ error: "代理异常：" + String(e?.message || e) });
  }
}
