# 攻略保鲜期 · GuideFresh

> 高赞不等于最新。给知乎旧攻略做一次“时效性体检”。

> 交付与后续操作见 [`HANDOFF.md`](./HANDOFF.md)。

「攻略保鲜期」是一个面向知乎内容消费场景的 AI 原型：把一篇旧高赞攻略拆成可验证的断言，再和评论区、最近回答、官方信息交叉对照，输出红/黄/绿三色补丁卡，告诉你哪一步已经失效、现在该怎么做、证据在哪。

- 赛事：知乎黑客松 S3 · 湾区共创季
- 赛道：AI × 知识与探索
- 形态：知乎 MV3 扩展（主形态，答案页右侧分析面板）+ Web 证据引擎/完整报告
- 主入口：https://vazabokihi43114-sudo.github.io/guide-freshness/extension/
- Demo 场景：香港银行开户、日本签证；任意知乎页面可跑实验模式

## 为什么做这个

知乎的高赞回答经常在搜索结果里排很多年，但政策、门槛、版本、价格、材料清单会变。用户照着 2023/2024 的攻略做，才发现已经过期；而真正的更新往往埋在评论区中后段，或者一篇没什么赞的新回答里。

「攻略保鲜期」不做“又一个 AI 总结器”，而是做三件事：

1. **拆断言**：把攻略里的政策、门槛、价格、版本、流程、截止时间拆成可验证的 claim。
2. **挖评论**：只挑含日期、亲测、具体限制的评论，过滤情绪、广告、玩梗。
3. **出补丁**：每一条结论都带原话、日期、来源链接与置信度；没有证据就标“存疑”。

## 当前功能

- 两个可切换场景：香港银行开户、日本签证
- 旧攻略步骤逐条标注：已失效 / 存疑 / 仍有效
- 2026 补丁卡：原文说 → 现在 → 怎么改
- 证据链展开：旧高赞、评论区、新回答、官方入口四类来源
- 评论区考古：把改变结论的评论单独拎出来
- 证据时间线：正文 → 评论 → 新文章，按时间摊开
- 本地证据复核：拆断言 → 挖评论 → 找新证 → 出补丁
- 置信度、来源日期、跳转原帖
- 官方搜索 API 实时模式：同一关键词按“赞同 / 最新”对比
- **差异视图**：先看“旧回答 vs 2026 实际”，标出 3 个关键差距、会怎么坑你、现在怎么做
- **出发前检查清单**：把补丁变成可执行动作
- **AI 复核**：调用 DeepSeek 官方 API 逐条判断，输出理由、补丁、置信度与证据编号
- **AI × 人工对照**：AI 与人工结论不一致时标“AI 有异议”，交给人裁决
- **MV3 扩展（主形态）**：知乎答案/文章页右下角「体检这篇攻略」，点击后在页面右侧直接弹出分析面板，不跳网页
- **全场景实验模式**：任意知乎页面/粘贴正文，官方搜索 + DeepSeek 自动抽 claim；页面固定标「实验模式 · 证据有限」
- 证据编号可点击回源
- 搜索关键词切换场景
- 一键复制补丁摘要
- 响应式布局，适配桌面与手机

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:5173`。

构建：

```bash
npm run build
npm run preview
```

## 接入知乎官方搜索 + DeepSeek 官方 API

1. 打开 `https://developer.zhihu.com/profile`，登录后创建 **Access Secret**。
2. 复制 `.env.example` 为 `.env`，填入：
   ```bash
   ZHIHU_ACCESS_SECRET=你的_access_secret
   DEEPSEEK_API_KEY=你的_deepseek_key
   ```
   可选：`DEEPSEEK_MODEL`（默认 `deepseek-flash`）。
3. 重新运行 `npm run dev`。页面中的“官方 API 实时样本”会自动出现；未配置时自动回退到人工证据包。

已接入：
- `GET /api/zhihu/search` → 官方站内搜索 `zhihu_search`（证据层）
- `GET /api/zhihu/global-search` → 官方全网搜索
- `GET /api/zhihu/health` → 是否已配置 Zhihu Secret / DeepSeek key
- `POST /api/zhihu/verify` → DeepSeek 官方 API（默认 `deepseek-flash`），对 claim 逐条复核
- `POST /api/zhihu/analyze-page` → 全场景实验模式：页面正文 + 官方搜索 + DeepSeek，自动抽 claim
- `GET /api/zhihu/analysis/:id` → 取回实验分析结果（30 分钟内存缓存）
- `POST /api/zhihu/chat` → DeepSeek 通用对话（调试用）

> 2026-12-15 起，推理层从知乎直答切换到 DeepSeek 官方 API（`server/llm.mjs`）：知乎直答更适合直接总结/回答知乎内容；claim 级审稿需要严格 JSON、可控模型版本和敏感主题稳定性。知乎官方搜索 `zhihu_search` 仍是证据层，未变。

实现方式：Vite 开发中间件在本地代理官方 API；Netlify 部署时由 `netlify/functions/zhihu.mjs` 代理。Access Secret 只放在服务端环境变量里，不进入前端 bundle。

## 部署（Netlify）

仓库已包含 `netlify.toml` 与 `netlify/functions/zhihu.mjs`：

```bash
npm run build
npx netlify deploy --prod --dir=dist
```

在 Netlify 站点设置里添加环境变量：

```text
ZHIHU_ACCESS_SECRET=你的_access_secret
DEEPSEEK_API_KEY=你的_deepseek_key
```

`/api/zhihu/*` 会重写到 `/.netlify/functions/zhihu/:splat`。Secret 只存在于服务端环境变量，不会进入前端 bundle。

## 技术栈

- React 19 + TypeScript
- Vite 8
- 纯 CSS（无 UI 框架）
- 官方 API 代理：Vite middleware（开发）/ Netlify Function（部署）
- 静态兜底：人工 evidence pack 在 `src/data/scenarios.ts`

## 目录

```text
guide-freshness/
├─ src/
│  ├─ App.tsx                    # 页面与交互
│  ├─ App.css                    # 视觉系统
│  ├─ components/LiveEvidence.tsx# 官方 API 实时搜索
│  ├─ lib/zhihu.ts               # 官方 API 类型与请求
│  ├─ data/scenarios.ts          # 两个场景的证据包与断言
│  └─ index.css
├─ server/
│  ├─ zhihu.mjs                  # 知乎官方搜索 API + 缓存
│  ├─ llm.mjs                    # DeepSeek 官方 API（JSON 模式）
│  ├─ verify.mjs                 # DeepSeek claim 复核 + JSON 校验
│  └─ vite-api-plugin.mjs        # 本地开发中间件
├─ extension/                    # MV3 知乎体检扩展（主形态）
│  ├─ manifest.json
│  ├─ content.js
│  ├─ content.css
│  ├─ scenarios.js               # 香港/日本离线精修证据包
│  └─ README.md
├─ netlify/functions/zhihu.mjs   # 生产环境函数代理
├─ docs/
│  ├─ IDEA_POST.md               # 知乎「想法」帖草稿
│  ├─ PRODUCT_PLAN.md            # 产品说明计划书（提交用）
│  ├─ 攻略保鲜期-产品说明计划书.pdf # 10 页 PDF（提交用）
│  ├─ ARCHITECTURE.md            # 技术架构
│  ├─ DEMO_SCRIPT.md             # 2–3 分钟 demo 脚本
│  ├─ SUBMISSION_FORM.md         # 提交表单填写草稿
│  └─ SUBMISSION_CHECKLIST.md
├─ .env.example                  # Access Secret 模板（不要提交 .env）
└─ README.md
```

## 数据说明

MVP 默认使用**人工证据包**：每条证据都来自公开知乎页面，并在 `src/data/scenarios.ts` 里保留原话、作者、日期和链接。这样做的原因是：

- 保证 demo 稳定，不依赖实时接口；
- 官方搜索结果只给摘要与精选评论，claim 仍需人工/模型复核；
- 人工复核可以避免“AI 编造最新事实”。

配置 `ZHIHU_ACCESS_SECRET` + `DEEPSEEK_API_KEY` 后，页面会显示**官方搜索 API 的实时样本**（按赞同 / 按最新），点击“运行 AI 复核”会调用 **DeepSeek 官方 API** 做逐条判断。主报告仍以人工核验的证据包为基线；AI 结论是第二次判断，两者不一致时会标“AI 有异议”，不会让模型直接覆盖人工结论。

```text
关键词/旧帖 URL
  → 站内搜索（旧高赞 + 最近回答）
  → 评论抽取（含日期/亲测/限制）
  → DeepSeek（逐条 claim 复核）
  → claim 抽取 + 冲突判断
  → 红黄绿补丁卡
```

## 重要边界

- 本页是黑客松演示，不是签证、银行或法律建议。
- 所有结论以官方最新公告为准；示例内容引用处已附链接。
- 目前只覆盖两个场景，不承诺“全网所有攻略”。
- 不抓取非公开数据，不绕过登录/验证码，不批量爬取。

## 赛事目标

- 主目标：前 15 名 / 优秀奖（¥1,000）+ 最佳知识洞察奖（¥2,000）
- 次目标：最佳社区人气奖（¥2,000）
- 冲刺：三等奖 ¥5,000 / 二等奖 ¥10,000
- 官方奖池：¥120,000；主奖 15 个名额
- 官方时间：报名/组队截止 12/04 23:59；作品提交 12/05 10:00–12/07 10:00；评审 12/07–12/11；决赛 12/19 深圳（支持线上）

详见 `docs/SUBMISSION_CHECKLIST.md`。

## 已完成 / 下一步

已完成：

- [x] 接入官方站内搜索 `zhihu_search`（按赞同 / 按最新）
- [x] 接入 DeepSeek 官方 API（默认 `deepseek-flash`）做 claim 复核与实验模式分析
- [x] AI 结论与人工证据包对照，标“AI 有异议”
- [x] 香港 2025-11 线上重开、2026-01 管理费等数据修正
- [x] 日本 10 年签、2026-07 费用上调、在职证明“存疑”修正
- [x] 构建 / lint 通过

下一步：

- [ ] 公网部署 + 环境变量配置
- [ ] 2–3 分钟 Demo 视频
- [ ] 代码仓库整理（提交窗口内）
- [ ] 扩展到更多场景：租房、报税、软件版本、保险
- [ ] 接知乎 OAuth，支持“体检我的收藏夹/我的高赞回答”
- [ ] 增加“变更提醒”：收藏的攻略有新评论/新回答时提醒
