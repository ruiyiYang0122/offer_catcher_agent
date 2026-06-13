# Offer 捕手 · 自托管部署说明

一个「学生求职智能匹配」Web 应用：录入简历 → 岗位智能匹配排序 → 简历诊断与优化。
前端 React（Vite），后端是一个轻量代理（`api/llm.js`），把请求转发给「OpenAI 兼容」的大模型接口。
**API key 只存在服务端环境变量里，前端永远拿不到 key。**

---

## 一、为什么这样设计（国内可用的关键）

- Anthropic（Claude）官方不支持中国大陆，国内直连 `api.anthropic.com` 会 403 / 超时，注册也要海外手机号。
- 所以本项目默认把模型换成 **DeepSeek**（国内公司，`api.deepseek.com` 可直连、OpenAI 兼容、便宜、支持 JSON 输出）。
- 代理做了抽象：**换供应商只改环境变量，不改代码**。想用通义千问 / 智谱 GLM / 甚至经国内中转的 Claude，填对应地址即可（见 `.env.example`）。

---

## 二、准备一个模型 API Key（二选一）

**方案 A：DeepSeek（推荐）**
1. 打开 platform.deepseek.com 注册（支持国内手机号）。
2. 充值少量额度（这个 Demo 全程花费通常不到 1 元）。
3. 在「API Keys」里创建一个 key，形如 `sk-xxxx`。
4. 对应配置：`LLM_BASE_URL=https://api.deepseek.com`，`LLM_MODEL=deepseek-v4-flash`。

**方案 B：阿里云百炼 / 通义千问**（OpenAI 兼容，适合面阿里时演示）
- `LLM_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1`，`LLM_MODEL=qwen-plus`，key 在百炼控制台获取。

---

## 三、部署到 Vercel（最省事，约 10 分钟）

1. 把本文件夹推到一个 GitHub 仓库（`git init && git add . && git commit && git push`）。
   > `node_modules`、`.env`、`dist` 已在 `.gitignore` 中，不会被上传。
2. 打开 vercel.com，用 GitHub 登录，点 **Add New → Project**，导入这个仓库。
3. Vercel 会自动识别为 Vite 项目，**Build/Output 全部保持默认**，先别点 Deploy。
4. 在 **Environment Variables** 里加三条（值用你方案 A/B 的）：
   - `LLM_BASE_URL` = `https://api.deepseek.com`
   - `LLM_MODEL` = `deepseek-v4-flash`
   - `LLM_API_KEY` = `你的密钥`
5. 点 **Deploy**，等 1～2 分钟，得到 `https://你的项目名.vercel.app`。
6. 打开链接，点「载入示例简历」→「开始智能匹配」，能出结果即成功。

完成后这个链接**任何人无需登录就能用**（AI 推理由你的 key 在后端完成）。

---

## 四、本地调试（可选）

普通 `npm run dev` 不会启动 `api/` 里的后端函数。要本地连后端，用 Vercel CLI：

```bash
npm i -g vercel
vercel link            # 关联到你的 Vercel 项目
vercel env pull        # 拉取环境变量到本地 .env
vercel dev             # 同时跑前端 + api/llm.js，访问 http://localhost:3000
```

---

## 五、国内访问的一个提醒

模型接口（DeepSeek）国内可直连，**这一层没问题**。需要注意的是**页面本身的托管**：
`*.vercel.app` 域名在中国大陆有时较慢或不稳定。两种处理：

- **够用方案**：演示 / 录屏时 Vercel 通常能打开，作业提交附链接 + 录屏即可。
- **更稳方案**：把前端 + 函数部署到国内云的 Serverless（如腾讯云 EdgeOne Pages、阿里云函数计算 FC、阿里云 Webify）。代码无需改动；若绑自定义域名，国内云一般要求 ICP 备案。

---

## 文件结构

```
offer-catcher-deploy/
├── api/llm.js          后端代理（持有 key、转发给模型）
├── src/App.jsx         应用主体（匹配 + 诊断 UI 与逻辑）
├── src/main.jsx        React 入口
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── .env.example        环境变量样例（A/B/C 三套）
```
