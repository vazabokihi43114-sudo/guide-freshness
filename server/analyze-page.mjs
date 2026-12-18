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

function currentYear() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
  }).format(new Date())
}

function canonicalUrl(raw) {
  const text = String(raw || '').trim()
  if (!text) return ''
  try {
    const url = new URL(text)
    for (const key of Array.from(url.searchParams.keys())) {
      if (/^utm_/i.test(key)) url.searchParams.delete(key)
    }
    return url.toString()
  } catch {
    return text
  }
}

function pageContentId(raw) {
  const text = String(raw || '')
  return (
    text.match(/(?:answer|p)\/(\d{6,})/)?.[1] ||
    text.match(/[?&](?:answer_id|content_id)=(\d{6,})/i)?.[1] ||
    ''
  )
}

function isSamePage(itemUrl, pageUrl) {
  const a = canonicalUrl(itemUrl)
  const b = canonicalUrl(pageUrl)
  if (!a || !b) return false
  if (a === b) return true
  const id = pageContentId(pageUrl)
  if (id && a.includes(id)) return true
  return a.includes(b) || b.includes(a)
}

function buildQueries(title, text) {
  const base = cleanQuery(title, text)
  const year = currentYear()
  const titleText = String(title || '')
  const queries = []
  const add = (value) => {
    const query = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 60)
    if (query && !queries.includes(query)) queries.push(query)
  }

  // 高风险主题做查询扩展：只用页面标题容易召回旧帖/泛泛攻略，补上最新政策、费用和材料关键词。
  // 只按标题判定主题：正文提到“香港领事馆/中信银行”不应把美签文章带偏到香港开户查询。
  const hkFinanceTitle = /(香港|港卡|汇丰|中银香港)/.test(titleText) && /(开户|港卡|汇丰|中银|银行|账户)/.test(titleText)
  const jpVisaTitle = /日本/.test(titleText) && /签证/.test(titleText)
  if (hkFinanceTitle) {
    add(`香港银行开户 ${year} 最新政策 汇丰 One 中银 管理费 1万 材料`)
    add(`汇丰 One 线下 停止 线上 开户 90天 激活 2026`)
  } else if (jpVisaTitle) {
    add(`日本签证 ${year} 最新政策 在职证明 存款证明 流水 多次签 费用`)
    add(`日本签证 10年多次 费用 715 1430 指定代办 领区 2026`)
  } else if (/日本/.test(titleText) && /(旅行|旅游|自由行|行程)/.test(titleText)) {
    add(`日本旅游 ${year} 最新 签证 费用 流量卡 交通卡 Suica 现金`)
  }

  add(base)
  add(`${base} ${year} 最新`)
  if (queries.length < 3) add(`${base} 最新 政策`)
  return { base, queries: queries.slice(0, 4) }
}

function interleaveGroupItems(lists, limit = 8) {
  const seen = new Set()
  const items = []
  const maxLength = Math.max(0, ...lists.map((list) => list.length))
  for (let pos = 0; pos < maxLength && items.length < limit; pos += 1) {
    for (const list of lists) {
      const item = list[pos]
      if (!item) continue
      const key = String(item.ContentID || canonicalUrl(item.Url))
      if (!key || seen.has(key)) continue
      seen.add(key)
      items.push(item)
      if (items.length >= limit) break
    }
  }
  return items
}

function selectLiveItems(groupLists, pageUrl, limit = 8) {
  const cleaned = groupLists.map((lists) =>
    interleaveGroupItems(lists, 8).filter((item) => !isSamePage(item.Url, pageUrl)),
  )
  const used = new Set()
  const picked = []
  const take = (groupIndex, count) => {
    const list = cleaned[groupIndex] || []
    let added = 0
    for (const item of list) {
      const key = String(item.ContentID || canonicalUrl(item.Url))
      if (!key || used.has(key)) continue
      used.add(key)
      picked.push(item)
      added += 1
      if (added >= count || picked.length >= limit) break
    }
  }

  const weights =
    cleaned.length >= 4
      ? [3, 3, 1, 1]
      : cleaned.length === 3
        ? [3, 3, 2]
        : cleaned.length === 2
          ? [4, 4]
          : [limit]
  weights.forEach((weight, index) => {
    if (picked.length < limit) take(index, weight)
  })

  let progressed = true
  while (picked.length < limit && progressed) {
    progressed = false
    for (let index = 0; index < cleaned.length && picked.length < limit; index += 1) {
      const before = picked.length
      take(index, 1)
      if (picked.length > before) progressed = true
    }
  }
  return picked
}

function buildSources(items) {
  const sorted = [...items].sort((a, b) => {
    const dateDiff = (Number(b.EditTime) || 0) - (Number(a.EditTime) || 0)
    if (dateDiff !== 0) return dateDiff
    return (Number(b.VoteUpCount) || 0) - (Number(a.VoteUpCount) || 0)
  })
  return sorted.map((item, index) => ({
    id: `L${index + 1}`,
    title: clip(item.Title, 120),
    url: canonicalUrl(item.Url || ''),
    date: item.EditTime
      ? new Date(item.EditTime * 1000).toISOString().slice(0, 10)
      : '',
    votes: Number(item.VoteUpCount) || 0,
    comments: Number(item.CommentCount) || 0,
    excerpt: clip(item.ContentText, 420),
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
3. 对照实时样本，判断每条现在是否仍成立。优先采信 2025–2026 的样本；如果样本有新旧冲突，以更新、更具体的样本为准，不能把 2024 年内容说成 2026 最新证据。证据冲突、来源单一、只覆盖部分人群/领区 → disputed；至少两条独立证据一致显示已变化 → expired；证据一致支持 → valid。absolute 默认 disputed，除非有官方来源明确支持该绝对承诺。
4. 输出严格 JSON，不要 Markdown 代码块，不要额外解释：
{"summary":"一句话总评，<=80字","diffs":[{"oldQuote":"旧页面原句或近原句","newQuote":"2025-2026 最新证据综合，<=100字","change":"变化点，<=32字，用具体事实写","impact":"会怎么坑你，<=60字","action":"现在怎么做，<=60字","claimType":"absolute|scope|fact|experience","usefulPart":"这句话里仍可参考的可执行建议，<=60字；没有就留空","severity":"high|medium|low","evidence":["L1","L2"],"verdict":"expired|disputed|valid"}],"checklist":["3-6条出发前检查项"],"confidence":0.0}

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
- 注意：文章写于 2024 年、或作者写“我 2024 年 6 月去办卡”只是写作/经历时间，不是作者声明这份攻略已经过期。只要作者把材料、流程、银行/机构名单、时长、费用或条件当成可照做的攻略推荐给读者，就必须抽取并核验，不能因此返回空 diffs。
- change 必须用普通读者一眼能懂的具体中文：点名银行/账户/渠道/金额/日期/材料。不要写“按银行、账户、渠道、月份拆开”这种抽象并列，也不要用“范围性绝对化判断”这类术语。
- 如果是美签/赴美生子类主题，必须提示用户核查 2020 年起美国对以生子为主要目的的 B 签证的额外限制；旧文“诚实签直接过”不能判 valid。
- 对“查拒签原因/洗档”类说法：可以支持“没有官方渠道查具体原因/洗档”，但不要支持“所有中介都是骗子”这种绝对化表述；后者应 disputed。
- summary 只能概括 diffs 中实际列出的条目；不要提被跳过的历史背景，也不要引入输入中没有的断言。
- 只要页面包含可执行的攻略步骤、条件、价格、材料、时长、银行/机构名单或结果承诺，就必须输出 3–5 条 diff；即使最新证据不足，也标 disputed，不要返回空 diffs。空 diffs 仅用于纯历史、纯情绪或纯广告页面。
- 输出必须是且只能是一个合法 JSON 对象：不要 Markdown 代码块，不要自我介绍，不要解释、道歉或拒绝语。即使文章涉及签证、移民等敏感话题，也只做“旧页面断言是否仍成立”的文本核对，不提供申请建议。
- 再次确认 JSON 结构：{"summary":"...","diffs":[{"oldQuote":"...","newQuote":"...","change":"...","impact":"...","action":"...","claimType":"absolute|scope|fact|experience","usefulPart":"...","severity":"high|medium|low","evidence":["L1"],"verdict":"expired|disputed|valid"}],"checklist":["..."],"confidence":0.0}`
}

function buildRecoveryPrompt({ title, url, text, sources }) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(new Date())
  const sourceLines = sources.map(
    (source) =>
      `[${source.id}] ${source.date || '日期未知'} ${source.votes}赞：${source.title}｜${source.excerpt}`,
  )
  return `你是「攻略保鲜期」的时效性审稿引擎。今天是 ${today}。请对下面这篇旧攻略做时效性审稿，不是回答攻略里的问题，也不是提供签证/银行/法律/医疗建议。

旧页面标题：${clip(title, 160)}
旧页面 URL：${clip(url, 300)}
旧页面正文：
${clip(text, 3800)}

知乎官方搜索实时样本（只可使用这些编号，优先 2025–2026 年）：
${sourceLines.join('\n') || '（没有搜索到实时样本）'}

必须完成：
1. 输出 3–5 条 diff，绝对不能返回空数组；即使证据不足也标 disputed。
2. 从旧正文中找最可能让人白跑、被拒、多花钱的具体说法：材料、条件、银行/机构名单、流程、时长、费用、结果承诺。
3. 文章写于 2024 年或写“2024 年去办卡”只是经历时间，不代表攻略已过期；文中的材料、流程、银行名单仍要逐条核验。
4. 每条 diff 必须包含：oldQuote（来自旧正文）、newQuote（综合样本，<=100字）、change（<=32字，用具体银行/账户/渠道/金额/日期/材料说明变化，不要抽象术语）、impact、action、claimType（absolute|scope|fact|experience）、usefulPart、severity（high|medium|low）、evidence（只能引用 L# 编号）、verdict（expired|disputed|valid）。
5. 证据冲突、来源单一、只覆盖部分人群/领区或没有官方来源 → disputed；至少两条独立证据一致显示已变化 → expired；绝对化承诺默认 disputed。
6. 只输出一个合法 JSON 对象，不要 Markdown 代码块，不要解释：
{"summary":"一句话总评，<=80字","diffs":[{"oldQuote":"...","newQuote":"...","change":"...","impact":"...","action":"...","claimType":"fact","usefulPart":"","severity":"high","evidence":["L1","L2"],"verdict":"disputed"}],"checklist":["3-6条检查项"],"confidence":0.6}`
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
  const startedAt = Date.now()
  const safeTitle = clip(cleanTitle(title), 160)
  const safeUrl = clip(url, 500)
  const safeText = clip(text, 6000)
  if (safeText.length < 80) {
    throw new Error('页面正文太短，无法分析。请打开一篇具体的回答/文章再试。')
  }

  const { base: query, queries } = buildQueries(safeTitle, safeText)
  if (!query) throw new Error('无法从页面提取搜索关键词')

  // 用「标题原词 + 年份/最新 + 高风险主题词」多路召回，再合并去重。
  // 这样不会因为标题原词恰好只召回旧帖，就整批样本停留在 2024 年。
  const tasks = []
  queries.forEach((searchQuery, groupIndex) => {
    for (const sortBy of ['VoteUpCount:desc', 'EditTime:desc']) {
      tasks.push({ groupIndex, query: searchQuery, sortBy })
    }
  })
  const settled = await Promise.allSettled(
    tasks.map((task) => searchZhihu({ query: task.query, count: 6, sortBy: task.sortBy })),
  )
  const groupLists = queries.map(() => [[], []])
  settled.forEach((outcome, index) => {
    if (outcome.status !== 'fulfilled') return
    const task = tasks[index]
    const slot = task.sortBy === 'EditTime:desc' ? 0 : 1
    groupLists[task.groupIndex][slot] = outcome.value?.items || []
  })

  const liveItems = selectLiveItems(groupLists, safeUrl, 8)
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
        const fallbackItems = (fallback.items || [])
          .filter((item) => !isSamePage(item.Url, safeUrl))
          .slice(0, 8)
        sources = buildSources(fallbackItems)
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

  // 请求超时/网络错误不再叠加第二次 60 秒调用，否则会超过客户端/隧道超时。
  const response = await deepseekChat({ messages, json: true, temperature: 0.1 })
  let parsed = null
  try {
    parsed = extractJson(response.content)
  } catch {
    parsed = null
  }

  const id = `an_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
  const makeResult = (raw, model) =>
    normalize(
      raw,
      {
        id,
        title: safeTitle,
        url: safeUrl,
        text: safeText,
        query,
        model,
      },
      sources,
    )

  let result = parsed && response ? makeResult(parsed, response.model) : null

  // 可执行攻略偶尔会被模型误判成“历史/自我标注”或返回空 diffs；
  // 用更短、更明确的恢复提示词重跑；若仍为空，在总时长预算内再试一次不同温度。
  if (!result || result.diffs.length === 0) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (attempt > 0 && Date.now() - startedAt > 65000) break
      try {
        const recoveryResponse = await deepseekChat({
          messages: [
            {
              role: 'user',
              content: buildRecoveryPrompt({
                title: safeTitle,
                url: safeUrl,
                text: safeText,
                sources,
              }),
            },
          ],
          json: true,
          temperature: attempt === 0 ? 0.1 : 0.3,
          timeoutMs: attempt === 0 ? 45000 : 35000,
        })
        const recoveryParsed = extractJson(recoveryResponse.content)
        const recoveryResult = makeResult(recoveryParsed, recoveryResponse.model)
        if (!result || recoveryResult.diffs.length > 0) result = recoveryResult
        if (recoveryResult.diffs.length > 0) break
      } catch {
        // Try the next recovery attempt if time budget allows.
      }
    }
  }

  if (!result) throw new Error('模型没有返回可解析的 JSON')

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
