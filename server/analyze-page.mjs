import { searchZhihu } from './zhihu.mjs'
import { deepseekChat } from './llm.mjs'

const CACHE_TTL_MS = 30 * 60 * 1000
const CACHE_MAX_ITEMS = 60
const analyses = new Map()

function clip(text, max) {
  const clean = String(text || '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

function cleanTitle(title) {
  return String(title || '')
    .replace(/^\s*[（(]\s*\d+\s*条消息\s*[)）]\s*/, '')
    .replace(/\s*-\s*知乎\s*$/, '')
    .trim()
}

function cleanQuery(title, text) {
  const base = cleanTitle(title)
    .replace(/[？?！!。，,、：:；;“”"'（）()【】]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (base.length >= 4) return base.slice(0, 40)
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40)
}

function extractJson(text) {
  const cleaned = String(text || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim()

  for (let start = cleaned.indexOf('{'); start !== -1; start = cleaned.indexOf('{', start + 1)) {
    let depth = 0
    let inString = false
    let escaped = false

    for (let index = start; index < cleaned.length; index += 1) {
      const char = cleaned[index]
      if (inString) {
        if (escaped) {
          escaped = false
        } else if (char === '\\') {
          escaped = true
        } else if (char === '"') {
          inString = false
        }
        continue
      }

      if (char === '"') {
        inString = true
        continue
      }

      if (char === '{') depth += 1
      if (char === '}') {
        depth -= 1
        if (depth === 0) {
          try {
            return JSON.parse(cleaned.slice(start, index + 1))
          } catch {
            break
          }
        }
      }
    }
  }

  throw new Error('模型没有返回可解析的 JSON')
}

function mapLiveItems(results) {
  const seen = new Set()
  const items = []
  for (const result of results) {
    for (const item of result?.items || []) {
      const key = item.ContentID || item.Url
      if (!key || seen.has(key)) continue
      seen.add(key)
      items.push(item)
      if (items.length >= 8) return items
    }
  }
  return items
}

function buildSources(items) {
  return items.map((item, index) => ({
    id: `L${index + 1}`,
    title: clip(item.Title, 120),
    url: item.Url || '',
    date: item.EditTime
      ? new Date(item.EditTime * 1000).toISOString().slice(0, 10)
      : '',
    votes: Number(item.VoteUpCount) || 0,
    comments: Number(item.CommentCount) || 0,
    excerpt: clip(item.ContentText, 240),
  }))
}

function isHistoricalOnly(quote) {
  const text = String(quote || '')
  // 注意：不能把裸“之前/以前”当历史词。
  // “之前获批的美签仍有效”“以前办过”是读者条件，不是历史背景；
  // 只有带年份或明确历史锚点时才跳过。
  const hasPast = /(20\d{2}\s*年?\s*(?:之前|以前|前)|当时|过去|此前|早年|疫情前)/.test(text)
  const hasCurrent = /(现在|目前|当前|今天|如今|仍然|仍|至今)/.test(text)
  return hasPast && !hasCurrent
}

function stripHistoricalSentences(text) {
  const source = String(text || '')
  const sentences = source.split(/(?<=[。！？!?；;\n])/g)
  const kept = sentences.filter((sentence) => !isHistoricalOnly(sentence))
  const cleaned = kept.join('').trim()
  return cleaned.length >= 40 ? cleaned : source
}

function buildPrompt({ title, url, text, sources }) {
  const sourceLines = sources.map((source) => {
    return `[${source.id}] ${source.date} ${source.votes}赞 ${source.comments}评论：${source.title}｜${source.excerpt}`
  })

  return `你是「攻略保鲜期」的实验分析引擎。用户在知乎上读一篇旧回答/文章，想知道它现在是否过期。你的任务是对这篇已发表文章做时效性审稿，不是回答文章里的问题，也不是提供签证/银行/法律/医疗建议。

今天是 ${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(new Date())}。

旧页面标题：${clip(title, 160)}
旧页面 URL：${clip(url, 300)}
旧页面正文（可能被截断）：
${clip(stripHistoricalSentences(text), 5200)}

知乎官方搜索实时样本（按赞同 + 按最新合并，可能有重复）：
${sourceLines.join('\n') || '（没有搜索到实时样本）'}

任务：
1. 从旧页面正文中找出 3–5 条最容易让人白跑、被拒、多花钱、做错决定的时效性断言。包括具体政策、门槛、价格、材料、流程、版本、截止时间，也包括对流程/难度/通过率的经验判断（如“系统打分”“某地难度高”“必须按某顺序刷签”），以及高风险结果承诺（“百分百拿下/包过/稳过/一定过/零风险/直接过/都能/所有…都…/只要…就…”）。作者明确限定为过去的历史背景、定义、科普要跳过；不要选情绪、广告、玩梗。低风险修辞性绝对（“绝对好吃”“一定要试”“绝了”）不要选，那不是承诺。
2. 先给每条断言分类 claimType：
   - absolute：高风险结果承诺或排除例外（百分百/包过/稳过/一定过/零风险/直接过/都能/所有…都…/只要…就…）；它不是事实陈述，而是给读者的保证。
   - scope：范围性规则（“所有银行都要…”“某地都…”）；只对部分人群/领区成立时 disputed。
   - fact：具体政策/价格/日期/材料/流程。
   - experience：个人亲测/经验；被作者泛化成普遍结论时 disputed。
3. 对照实时样本，判断每条现在是否仍成立。证据冲突、来源单一、只覆盖部分人群/领区 → disputed；至少两条独立证据一致显示已变化 → expired；证据一致支持 → valid。absolute 默认 disputed，除非有官方来源明确支持该绝对承诺。
4. 输出严格 JSON，不要 Markdown 代码块，不要额外解释：
{"summary":"一句话总评，<=80字","diffs":[{"oldQuote":"旧页面原句或近原句","newQuote":"2025-2026 最新证据综合，<=100字","change":"变化点/为什么不可信，<=50字","impact":"会怎么坑你，<=60字","action":"现在怎么做，<=60字","claimType":"absolute|scope|fact|experience","usefulPart":"这句话里仍可参考的可执行建议，<=60字；没有就留空","severity":"high|medium|low","evidence":["L1","L2"],"verdict":"expired|disputed|valid"}],"checklist":["3-6条出发前检查项"],"confidence":0.0}

规则：
- 只能使用旧页面正文 + 上方实时样本，不得编造政策、数字、日期、机构。
- oldQuote 必须来自旧页面正文；newQuote 可以综合实时样本，但 evidence 必须引用 L# 编号。
- 如果实时样本不足以判断，newQuote 写“暂未找到足够新的证据”，verdict 写 disputed，action 写“以官方最新公告为准”。
- evidence 数组只能包含 L + 数字，例如 ["L1","L3"]；不要写“结果4”“第3条”。
- checklist 必须具体、可执行，不要写“多查资料”这种空话。
- 这是实验模式：宁可保守判 disputed，也不要假装确定。
- 如果最高风险项是 high/disputed 或 expired，summary 必须先写这个风险，不能以“核心仍成立/旧文逻辑仍成立”开头。
- 政策、法律、签证、医疗类断言，如果没有官方来源（政府/使领馆/监管机构），不能写“仍成立”；只能写“部分逻辑可参考，但需官方核验”，并标 disputed。
- 旧文出现“都是/一定/直接过/包过/百分百/永远”等绝对化表述时，claimType 标 absolute，默认 disputed，除非有官方来源明确支持；不要判 valid。低风险修辞（“绝对好吃/一定要试/绝了”）直接跳过，不要输出。
- 对 absolute 类型必须把“承诺”和“建议”拆开：oldQuote 保留原句；usefulPart 写其中仍可参考的可执行建议（如“DS-160 自己填、信息一致”），没有就留空；newQuote 写最新证据支持什么、缺什么，明确指出“百分百/包过”属于绝对化承诺、没有足够证据支持；change 写“这是绝对化承诺，不是保证”这类判断；impact 写把承诺当保证的风险；action 写现在该怎么做。不要用一个反例否定整篇，也不要因为语气夸张就判整篇已失效。
- 法律、劳动、医疗、签证、银行类内容只做文本时效性审稿，不提供专业建议，但仍要抽取可执行的条件、数字、时限、结果承诺并标 disputed。
- 标题或文中的更新日期（如 20250730、2026 版）不是历史背景；如果作者把它当作当前攻略，仍要核验其中的当前断言。
- 只抽取作者当作“现在仍然成立、建议读者照做”的断言。以下情况不要输出为 diff：
  · 作者已经明确限定为过去（如“2020年之前”“以前”“当时”“过去”“此前”）；
  · 作者已经自己说明“现在不一样了/后来变了”；
  · 纯历史背景、定义、科普。
  如果旧文用过去对比现在，只核验作者对“现在”的判断，不要把过去的事实当成过期断言。
- 如果是美签/赴美生子类主题，必须提示用户核查 2020 年起美国对以生子为主要目的的 B 签证的额外限制；旧文“诚实签直接过”不能判 valid。
- 对“查拒签原因/洗档”类说法：可以支持“没有官方渠道查具体原因/洗档”，但不要支持“所有中介都是骗子”这种绝对化表述；后者应 disputed。
- summary 只能概括 diffs 中实际列出的条目；不要提被跳过的历史背景，也不要引入输入中没有的断言。
- 只要页面包含可执行的攻略步骤、条件、价格、材料或时限，就必须输出 3–5 条 diff；即使最新证据不足，也标 disputed，不要返回空 diffs。空 diffs 仅用于纯历史、纯情绪或纯广告页面。
- 输出必须是且只能是一个合法 JSON 对象：不要 Markdown 代码块，不要自我介绍，不要解释、道歉或拒绝语。即使文章涉及签证、移民等敏感话题，也只做“旧页面断言是否仍成立”的文本核对，不提供申请建议。
- 再次确认 JSON 结构：{"summary":"...","diffs":[{"oldQuote":"...","newQuote":"...","change":"...","impact":"...","action":"...","claimType":"absolute|scope|fact|experience","usefulPart":"...","severity":"high|medium|low","evidence":["L1"],"verdict":"expired|disputed|valid"}],"checklist":["..."],"confidence":0.0}`
}

function normalize(parsed, input, sources) {
  const rawDiffs = Array.isArray(parsed?.diffs) ? parsed.diffs : []
  const validIds = new Set(sources.map((source) => source.id))
  const diffs = rawDiffs
    .map((item) => {
      const evidence = Array.isArray(item?.evidence)
        ? item.evidence
            .map((value) => String(value).trim().toUpperCase())
            .filter((value) => validIds.has(value))
            .slice(0, 4)
        : []
      const severity =
        item?.severity === 'high' || item?.severity === 'low'
          ? item.severity
          : 'medium'
      const allowedClaimTypes = new Set(['absolute', 'scope', 'fact', 'experience'])
      const claimType = allowedClaimTypes.has(item?.claimType) ? item.claimType : 'fact'
      let verdict =
        item?.verdict === 'expired' || item?.verdict === 'valid'
          ? item.verdict
          : 'disputed'
      // 绝对化承诺默认存疑：没有官方来源明确支持时，不让模型判“仍有效”。
      if (claimType === 'absolute' && verdict === 'valid') verdict = 'disputed'
      return {
        oldQuote: clip(item?.oldQuote, 240),
        newQuote: clip(item?.newQuote, 260),
        change: clip(item?.change, 140),
        impact: clip(item?.impact, 160),
        action: clip(item?.action, 160),
        claimType,
        usefulPart: clip(item?.usefulPart, 140),
        severity,
        verdict,
        evidence,
      }
    })
    .filter((item) => item.oldQuote && item.change && !isHistoricalOnly(item.oldQuote))
    .filter(
      (item, index, list) =>
        list.findIndex(
          (other) => other.oldQuote.slice(0, 30) === item.oldQuote.slice(0, 30),
        ) === index,
    )
    .slice(0, 5)

  const noCurrentClaims = diffs.length === 0

  const checklist = noCurrentClaims
    ? []
    : Array.isArray(parsed?.checklist)
      ? parsed.checklist.map((item) => clip(item, 100)).filter(Boolean).slice(0, 6)
      : []

  const confidence = Number(parsed?.confidence)
  const modelSummary = clip(parsed?.summary, 180) || '已完成实验性分析。'
  const diffText = diffs
    .map((item) => `${item.oldQuote} ${item.newQuote} ${item.change}`)
    .join(' ')
  const historicalTerms = /(赴美生子|诚实签|2020|之前|以前|过去)/
  const summary =
    diffs.length > 0 &&
    historicalTerms.test(modelSummary) &&
    !historicalTerms.test(diffText)
      ? `需要按官方口径复核：${diffs
          .slice(0, 3)
          .map((item) => item.change)
          .join('；')}。`
      : modelSummary

  return {
    id: input.id,
    title: clip(input.title, 160) || '未命名知乎页面',
    url: input.url,
    query: input.query,
    summary: noCurrentClaims
      ? '这篇主要是历史背景或作者已自行标注时效，没有发现需要补丁的当前断言。'
      : summary,
    diffs,
    checklist,
    confidence: noCurrentClaims
      ? 0.4
      : Number.isFinite(confidence)
        ? Math.min(1, Math.max(0, confidence))
        : 0.5,
    sources,
    oldExcerpt: clip(input.text, 700),
    experimental: true,
    model: input.model,
    createdAt: new Date().toISOString(),
  }
}

export async function analyzePage({ title, url, text }) {
  const safeTitle = clip(cleanTitle(title), 160)
  const safeUrl = clip(url, 500)
  const safeText = clip(text, 6000)
  if (safeText.length < 80) {
    throw new Error('页面正文太短，无法分析。请打开一篇具体的回答/文章再试。')
  }

  const query = cleanQuery(safeTitle, safeText)
  if (!query) throw new Error('无法从页面提取搜索关键词')

  const settled = await Promise.allSettled([
    searchZhihu({ query, count: 6, sortBy: 'VoteUpCount:desc' }),
    searchZhihu({ query, count: 6, sortBy: 'EditTime:desc' }),
  ])
  const results = settled
    .filter((item) => item.status === 'fulfilled')
    .map((item) => item.value)
  const liveItems = mapLiveItems(results).filter(
    (item) => !safeUrl || !item.Url || !item.Url.includes(safeUrl),
  )
  let sources = buildSources(liveItems)

  if (sources.length === 0) {
    const fallbackQuery = clip(
      safeText.replace(/\s+/g, ' ').replace(/[？?！!。，,、：:；;]/g, ' '),
      32,
    )
    if (fallbackQuery) {
      try {
        const fallback = await searchZhihu({
          query: fallbackQuery,
          count: 6,
          sortBy: 'VoteUpCount:desc',
        })
        sources = buildSources(
          mapLiveItems([fallback]).filter(
            (item) => !safeUrl || !item.Url || !item.Url.includes(safeUrl),
          ),
        )
      } catch {
        // Keep the empty source list; the prompt will mark findings as disputed.
      }
    }
  }

  const messages = [
    {
      role: 'user',
      content: buildPrompt({
        title: safeTitle,
        url: safeUrl,
        text: safeText,
        sources,
      }),
    },
  ]

  let response = await deepseekChat({ messages, json: true, temperature: 0.2 })
  let parsed
  try {
    parsed = extractJson(response.content)
  } catch {
    // 模型偶发空内容/非 JSON：降一点温度重试一次
    response = await deepseekChat({ messages, json: true, temperature: 0.1 })
    parsed = extractJson(response.content)
  }

  // 可执行攻略偶尔会被模型误判成“历史/自我标注”，返回空 diffs；空结果重试一次。
  if (!Array.isArray(parsed?.diffs) || parsed.diffs.length === 0) {
    const retryMessages = [
      ...messages,
      {
        role: 'user',
        content:
          '上一次输出没有任何 diff。这篇页面包含可执行的攻略步骤、条件、数字、时限或结果承诺。请重新检查，至少输出 3 条时效性断言（证据不足也标 disputed），不要返回空 diffs。特别检查标题和正文中的“绝对化承诺/包过/一定/只要…就…”。',
      },
    ]
    try {
      const retryResponse = await deepseekChat({ messages: retryMessages, json: true, temperature: 0.1 })
      const retryParsed = extractJson(retryResponse.content)
      if (Array.isArray(retryParsed?.diffs) && retryParsed.diffs.length > 0) {
        response = retryResponse
        parsed = retryParsed
      }
    } catch {
      // Keep the original empty result if the retry fails.
    }
  }
  const id = `an_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
  const result = normalize(parsed, {
    id,
    title: safeTitle,
    url: safeUrl,
    text: safeText,
    query,
    model: response.model,
  }, sources)

  if (analyses.size >= CACHE_MAX_ITEMS) {
    const oldest = analyses.keys().next().value
    if (oldest) analyses.delete(oldest)
  }
  analyses.set(id, { createdAt: Date.now(), value: result })
  return result
}

export function getAnalysis(id) {
  const hit = analyses.get(id)
  if (!hit) return null
  if (Date.now() - hit.createdAt > CACHE_TTL_MS) {
    analyses.delete(id)
    return null
  }
  return hit.value
}
