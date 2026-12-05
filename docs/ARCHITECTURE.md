# 攻略保鲜期 · 技术架构

## 1. 总览

```text
┌─────────────────────────────────────────────────────────────┐
│                        Browser (React)                      │
│  App.tsx / LiveEvidence.tsx / AiReviewPanel                 │
│  - 场景切换、补丁卡、时间线、评论区考古                      │
│  - 官方搜索实时样本                                          │
│  - AI 复核结果 + 人工结论对照                                │
└───────────────┬─────────────────────────────┬───────────────┘
                │ GET /api/zhihu/search       │ POST /api/zhihu/verify
                │ GET /api/zhihu/health       │
                ▼                             ▼
┌─────────────────────────────────────────────────────────────┐
│              Server-side proxy (no secret in bundle)        │
│  开发：server/vite-api-plugin.mjs + Vite middleware          │
│  生产：netlify/functions/zhihu.mjs                          │
└───────────────┬─────────────────────────────┬───────────────┘
                │                             │
                ▼                             ▼
┌───────────────────────────┐   ┌─────────────────────────────┐
│ developer.zhihu.com       │   │ developer.zhihu.com         │
│ GET /api/v1/content/      │   │ POST /v1/chat/completions   │
│     zhihu_search          │   │ model: zhida-fast-1p5       │
│ - Query / Count / SortBy  │   │ - strict JSON verdicts      │
│ - CommentInfoList         │   │ - evidence refs             │
└───────────────────────────┘   └─────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────────┐
│  Static evidence pack (src/data/scenarios.ts)               │
│  - 旧高赞原文、评论、新回答、官方入口                        │
│  - claim、verdict、patch、confidence、source                │
│  - 官方 API 不可用时的兜底                                   │
└─────────────────────────────────────────────────────────────┘
```

## 2. 请求链路

### 2.1 官方搜索

```text
LiveEvidence / runAnalysis
  → GET /api/zhihu/search?query=...&count=5&sortBy=VoteUpCount:desc
  → server/zhihu.mjs searchZhihu()
  → https://developer.zhihu.com/api/v1/content/zhihu_search
  → 返回 items[]（标题、作者、日期、赞同、评论、摘要、精选评论）
```

- `SortBy` 支持 `VoteUpCount`、`CommentCount`、`EditTime`、`CreateTime`。
- 10 分钟内存缓存，key 为 path + query + count + sortBy。
- 失败时前端回退到人工证据包。

### 2.2 AI 复核

```text
用户点击「运行 AI 复核」
  → 1) 取官方搜索实时样本（5 条，按赞同）
  → 2) POST /api/zhihu/verify
       body: { query, guideTitle, guideIntro, claims[], evidence[], liveItems[] }
  → server/verify.mjs
       - sanitize / clip 输入
       - buildPrompt()：只允许使用给定证据
       - zhidaChat({ model: 'zhida-fast-1p5' })
       - extractJson()：去掉 ```json 包裹，取第一个 { 到最后一个 }
       - normalizeResult()：校验 verdict / confidence / evidence
  → 返回 { overall, claims[], model, liveCount, liveItems[] }
  → 前端 AiReviewPanel 渲染，并与人工 claim.verdict 对比
```

### 2.3 失败与回退

| 失败点 | 行为 |
| --- | --- |
| 未配置 `ZHIHU_ACCESS_SECRET` | `/api/zhihu/health` 返回 `hasSecret:false`；页面显示“官方 API 待配置”，静态证据包可用 |
| 官方搜索失败 | AI 复核仍可只用人工证据包；页面提示实时样本不可用 |
| 直答失败/超时 | 页面显示“AI 复核未完成”，人工补丁卡仍然可用 |
| 直答返回非 JSON | `extractJson` 抛错；不展示未经校验的模型输出 |
| 直答漏掉某些 claim | 缺失项回退为 `disputed`，不伪造结论 |

## 3. 数据模型

```ts
Scenario {
  id, tab, query
  guideTitle, author, date, likes, comments, url
  summary, intro, commentLede
  steps: GuideStep[]          // 原文逐条标注
  claims: Claim[]             // 可验证断言
  commentHighlights[]         // 评论区考古
  timeline[]                  // 证据时间线
}

Claim {
  id, index, title
  verdict: 'expired' | 'disputed' | 'valid'
  oldClaim, currentReality, patch
  confidence: number
  sources: EvidenceSource[]
}

EvidenceSource {
  kind: 'old' | 'comment' | 'new' | 'official'
  label, author, date, quote, url, meta?
}
```

AI 复核结果：

```ts
AiReviewResult {
  overall, model, fetchedAt, liveCount
  claims: Array<{
    id, verdict, reason, patch, confidence, evidence: string[]
  }>
  liveItems: Array<{ id, title, url, date, votes }>
}
```

## 4. 安全与合规

- Access Secret 只在服务端环境变量：
  - 开发：`.env`（已在 `.gitignore`）
  - 生产：Netlify 环境变量
- 前端 bundle 不包含 secret；所有官方 API 调用经代理。
- `verify` 限制：最多 8 条 claim、24 条 evidence、6 条 live item。
- 请求体上限 1 MB。
- 不采集用户身份信息；MVP 无登录。
- 官方 API 额度 5000 次/天；缓存 + 限制输入规模。
- 页面声明：不构成银行/签证/法律建议，以官方最新公告为准。

## 5. 部署

### Netlify

```toml
[build]
  command = "npm run build"
  publish = "dist"

[functions]
  directory = "netlify/functions"

[[redirects]]
  from = "/api/zhihu/*"
  to = "/.netlify/functions/zhihu/:splat"
  status = 200
  force = true
```

环境变量：

```text
ZHIHU_ACCESS_SECRET=<developer.zhihu.com 创建的 Access Secret>
```

### 本地

```bash
npm install
npm run dev
# http://localhost:5173
```

`.env`：

```bash
ZHIHU_ACCESS_SECRET=...
```
