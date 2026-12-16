// 生成决赛路演 PPT（16:9）。用法：node scripts/build-finals-deck.mjs
import pptxgen from 'pptxgenjs'
import { resolve } from 'node:path'

const root = process.cwd()
const asset = (name) => resolve(root, 'docs/finals/assets', name)

const C = {
  paper: 'F3F0E8',
  card: 'FFFDF8',
  ink: '15181A',
  soft: '343A3A',
  muted: '625C51',
  muted2: '756E62',
  line: 'DED6C7',
  green: '176B55',
  greenSoft: 'E1F1E9',
  greenLine: 'A9D3C3',
  red: 'B33A2B',
  redSoft: 'F7E5DF',
  redLine: 'E5B7AD',
  amber: '855611',
  amberSoft: 'F8ECD7',
  amberLine: 'E6C994',
  blue: '245FB3',
}

const serif = 'SimSun'
const sans = 'Microsoft YaHei'
const mono = 'Consolas'

const pptx = new pptxgen()
pptx.layout = 'LAYOUT_16x9'
pptx.author = '冯晋毅 · 北风吹队'
pptx.company = '攻略保鲜期 · GuideFresh'
pptx.subject = '知乎黑客松 S3 决赛路演'
pptx.title = '攻略保鲜期 · 给旧攻略做审稿'

const addFooter = (slide, n, dark = false) => {
  slide.addText('攻略保鲜期 · GuideFresh · 知乎黑客松 S3', {
    x: 0.55,
    y: 5.3,
    w: 5.5,
    h: 0.2,
    fontFace: sans,
    fontSize: 8,
    color: dark ? '9A9488' : C.muted2,
    margin: 0,
  })
  slide.addText(String(n).padStart(2, '0'), {
    x: 9.2,
    y: 5.3,
    w: 0.3,
    h: 0.2,
    fontFace: mono,
    fontSize: 8,
    color: dark ? '9A9488' : C.muted2,
    align: 'right',
    margin: 0,
  })
}

const card = (slide, { x, y, w, h, fill = C.card, line = C.line, radius = 0.1 }) => {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: radius,
    fill: { color: fill },
    line: { color: line, width: 0.8 },
  })
}

const label = (slide, text, { x, y, w = 2, color = C.green, size = 9 }) => {
  slide.addText(text, {
    x,
    y,
    w,
    h: 0.22,
    fontFace: mono,
    fontSize: size,
    bold: true,
    color,
    charSpacing: 1.2,
    margin: 0,
  })
}

const body = (slide, text, { x, y, w, h, size = 11, color = C.soft, bold = false, font = sans, align = 'left' }) => {
  slide.addText(text, {
    x,
    y,
    w,
    h,
    fontFace: font,
    fontSize: size,
    bold,
    color,
    align,
    valign: 'top',
    margin: 0,
    fit: 'shrink',
    breakLine: false,
  })
}

// ---------------------------------------------------------------- 1 cover
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }

  label(s, 'ZHIHU HACKATHON S3 / AI × 知识与探索', { x: 0.72, y: 0.55, w: 5.2 })

  s.addText('高赞，\n不等于最新。', {
    x: 0.68,
    y: 1.05,
    w: 5.8,
    h: 1.72,
    fontFace: serif,
    fontSize: 44,
    bold: true,
    color: C.ink,
    lineSpacingMultiple: 0.95,
    margin: 0,
  })

  s.addText('攻略保鲜期 · 给旧攻略做审稿', {
    x: 0.72,
    y: 2.92,
    w: 5.4,
    h: 0.5,
    fontFace: sans,
    fontSize: 22,
    bold: true,
    color: C.green,
    margin: 0,
  })

  s.addText('在知乎答案页，一键体检这篇攻略。\n旧说法 → 2026 实际 → 会怎么坑你 → 现在怎么做。', {
    x: 0.72,
    y: 3.5,
    w: 5.2,
    h: 0.8,
    fontFace: sans,
    fontSize: 12,
    color: C.muted,
    lineSpacingMultiple: 1.3,
    margin: 0,
  })

  s.addText('北风吹队 · 冯晋毅  /  2026-12-19 深圳决赛', {
    x: 0.72,
    y: 4.72,
    w: 5.2,
    h: 0.25,
    fontFace: sans,
    fontSize: 10,
    color: C.muted2,
    margin: 0,
  })

  // right timeline card
  card(s, { x: 6.95, y: 0.78, w: 2.55, h: 4.0 })
  s.addText('2024 → 2026', {
    x: 7.15,
    y: 0.98,
    w: 2.1,
    h: 0.3,
    fontFace: mono,
    fontSize: 11,
    bold: true,
    color: C.ink,
    margin: 0,
  })
  s.addText('这篇旧回答，被 3 次变化推翻', {
    x: 7.15,
    y: 1.32,
    w: 2.1,
    h: 0.5,
    fontFace: sans,
    fontSize: 10,
    color: C.muted,
    margin: 0,
  })

  const rows = [
    ['2024-07', '272 赞：开户很容易', C.red],
    ['2025-06', '汇丰线下停开 One', C.amber],
    ['2025-11', 'App 线上重开，90 天内激活', C.green],
    ['2026-01', '需维持 1 万港币，否则月费 100', C.ink],
  ]
  let y = 1.98
  rows.forEach(([date, text, color], i) => {
    s.addShape(pptx.ShapeType.ellipse, {
      x: 7.15,
      y: y + 0.02,
      w: 0.11,
      h: 0.11,
      fill: { color },
      line: { color, width: 0 },
    })
    if (i < rows.length - 1) {
      s.addShape(pptx.ShapeType.line, {
        x: 7.2,
        y: y + 0.16,
        w: 0,
        h: 0.62,
        line: { color: C.line, width: 1 },
      })
    }
    s.addText(date, {
      x: 7.38,
      y,
      w: 0.95,
      h: 0.18,
      fontFace: mono,
      fontSize: 8,
      bold: true,
      color,
      margin: 0,
    })
    s.addText(text, {
      x: 7.38,
      y: y + 0.2,
      w: 1.88,
      h: 0.42,
      fontFace: sans,
      fontSize: 8.5,
      color: C.soft,
      margin: 0,
      fit: 'shrink',
    })
    y += 0.72
  })

  addFooter(s, 1)
}

// ---------------------------------------------------------------- 2 problem
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('一篇 2024 年的高赞，今天可能让你白跑', {
    x: 0.55,
    y: 0.42,
    w: 8.9,
    h: 0.6,
    fontFace: serif,
    fontSize: 25,
    bold: true,
    color: C.ink,
    margin: 0,
  })

  card(s, { x: 0.55, y: 1.35, w: 4.25, h: 2.55, fill: C.redSoft, line: C.redLine })
  s.addShape(pptx.ShapeType.rect, { x: 0.55, y: 1.35, w: 0.06, h: 2.55, fill: { color: C.red }, line: { color: C.red, width: 0 } })
  s.addText('旧回答 · 272 赞 · 2024-07-22', {
    x: 0.82,
    y: 1.55,
    w: 3.7,
    h: 0.22,
    fontFace: mono,
    fontSize: 9,
    bold: true,
    color: C.red,
    margin: 0,
  })
  s.addText('“现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。”', {
    x: 0.82,
    y: 1.9,
    w: 3.72,
    h: 1.25,
    fontFace: serif,
    fontSize: 17,
    color: C.ink,
    lineSpacingMultiple: 1.25,
    margin: 0,
  })
  s.addText('读完会觉得：带四件套、walk in 就能办。', {
    x: 0.82,
    y: 3.35,
    w: 3.7,
    h: 0.3,
    fontFace: sans,
    fontSize: 10,
    color: C.muted,
    margin: 0,
  })

  const items = [
    ['2025-06', '汇丰线下停开内地居民 One，只留 100 万港币的卓越理财。', C.red],
    ['2025-11', 'App 恢复线上申请 One，但 90 天内要赴港激活。', C.amber],
    ['2026-01', '非港 ID 新户需维持 1 万港币，否则每月 100 港币。', C.green],
  ]
  let y = 1.42
  items.forEach(([date, text, color]) => {
    s.addShape(pptx.ShapeType.ellipse, { x: 5.18, y: y + 0.07, w: 0.1, h: 0.1, fill: { color }, line: { color, width: 0 } })
    s.addText(date, {
      x: 5.38,
      y,
      w: 0.95,
      h: 0.22,
      fontFace: mono,
      fontSize: 9,
      bold: true,
      color,
      margin: 0,
    })
    s.addText(text, {
      x: 6.3,
      y: y - 0.02,
      w: 3.15,
      h: 0.78,
      fontFace: sans,
      fontSize: 10.5,
      color: C.soft,
      margin: 0,
      fit: 'shrink',
    })
    y += 0.82
  })

  card(s, { x: 0.55, y: 4.35, w: 8.9, h: 0.62, fill: C.greenSoft, line: C.greenLine })
  s.addText('高赞会在搜索结果里排很多年；真正的更新，往往埋在评论区中后段，或一篇低赞的新回答里。', {
    x: 0.78,
    y: 4.47,
    w: 8.45,
    h: 0.36,
    fontFace: sans,
    fontSize: 11.5,
    bold: true,
    color: C.green,
    margin: 0,
    fit: 'shrink',
  })

  addFooter(s, 2)
}

// ---------------------------------------------------------------- 3 solution
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('不跳网页：在你正在看的那篇旁边，做一次审稿', {
    x: 0.55,
    y: 0.38,
    w: 8.9,
    h: 0.55,
    fontFace: serif,
    fontSize: 23,
    bold: true,
    color: C.ink,
    margin: 0,
  })

  card(s, { x: 0.4, y: 1.05, w: 6.52, h: 4.28, fill: C.card, line: C.line, radius: 0.06 })
  s.addImage({ path: asset('01-demo-page.png'), x: 0.45, y: 1.1, w: 6.42, h: 4.18 })

  const points = [
    ['01', '就在答案页', '右下角「体检这篇攻略」，右侧 560px 面板，不换站、不重搜。'],
    ['02', 'claim 级差分', '旧说法 → 2026 实际 → 会怎么坑你 → 现在怎么做。'],
    ['03', '证据可回源', '每条带编号、日期、原帖链接；精修场景人工逐条核验。'],
  ]
  let y = 1.2
  points.forEach(([n, title, text]) => {
    s.addText(n, { x: 7.05, y, w: 0.35, h: 0.22, fontFace: mono, fontSize: 11, bold: true, color: C.green, margin: 0 })
    s.addText(title, { x: 7.4, y: y - 0.02, w: 2.1, h: 0.3, fontFace: sans, fontSize: 13, bold: true, color: C.ink, margin: 0 })
    s.addText(text, { x: 7.05, y: y + 0.32, w: 2.45, h: 0.75, fontFace: sans, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.25, margin: 0, fit: 'shrink' })
    y += 1.15
  })

  card(s, { x: 7.0, y: 4.55, w: 2.5, h: 0.68, fill: C.greenSoft, line: C.greenLine })
  s.addText('离线精修\n断网也能秒开', {
    x: 7.16,
    y: 4.63,
    w: 2.2,
    h: 0.5,
    fontFace: sans,
    fontSize: 10.5,
    bold: true,
    color: C.green,
    lineSpacingMultiple: 1.1,
    margin: 0,
  })

  addFooter(s, 3)
}

// ---------------------------------------------------------------- 4 output
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('第一屏不是总结，是「哪一句会坑你」', {
    x: 0.55,
    y: 0.38,
    w: 8.9,
    h: 0.55,
    fontFace: serif,
    fontSize: 24,
    bold: true,
    color: C.ink,
    margin: 0,
  })

  s.addImage({ path: asset('02-panel-top.png'), x: 0.42, y: 1.02, w: 2.62, h: 4.15 })

  const diffs = [
    ['01 / 开户门槛', '“敞开怀抱” → 按银行、账户、渠道、月份拆开', '2025-06 线下停开；2025-11 线上重开；2026-01 需 1 万港币余额。'],
    ['02 / 材料清单', '“四件套” → 只对部分银行成立', '评论区：中行要流水；工银亚洲要工作/学习/居住证明。'],
    ['03 / walk in', '默认路径 → 先预约 / 线上申请', '热门分行预约紧张；汇丰线下主要办卓越理财。'],
  ]
  let y = 1.1
  diffs.forEach(([tag, title, text]) => {
    card(s, { x: 3.28, y, w: 3.55, h: 1.08, fill: C.card, line: C.line })
    s.addText(tag, { x: 3.45, y: y + 0.1, w: 1.5, h: 0.18, fontFace: mono, fontSize: 8, bold: true, color: C.red, margin: 0 })
    s.addText(title, { x: 3.45, y: y + 0.3, w: 3.2, h: 0.28, fontFace: sans, fontSize: 10.5, bold: true, color: C.ink, margin: 0, fit: 'shrink' })
    s.addText(text, { x: 3.45, y: y + 0.6, w: 3.2, h: 0.4, fontFace: sans, fontSize: 8.5, color: C.muted, margin: 0, fit: 'shrink' })
    y += 1.2
  })

  card(s, { x: 7.02, y: 1.1, w: 2.48, h: 3.55, fill: C.greenSoft, line: C.greenLine })
  s.addText('出发前检查清单', {
    x: 7.18,
    y: 1.24,
    w: 2.2,
    h: 0.28,
    fontFace: sans,
    fontSize: 12,
    bold: true,
    color: C.green,
    margin: 0,
  })
  s.addText('☐ 先定银行 + 账户类型\n☐ 汇丰 One 先试 App\n☐ 备 1 万港币余额\n☐ 中银/工银备流水与证明\n☐ 热门分行先预约\n☐ 投资账户备资金来源声明', {
    x: 7.18,
    y: 1.62,
    w: 2.2,
    h: 2.25,
    fontFace: sans,
    fontSize: 8.8,
    color: C.soft,
    lineSpacingMultiple: 1.55,
    margin: 0,
    fit: 'shrink',
  })
  s.addText('默认前 2 条\n展开剩余 1 条', {
    x: 7.18,
    y: 3.98,
    w: 2.15,
    h: 0.5,
    fontFace: mono,
    fontSize: 8,
    bold: true,
    color: C.green,
    lineSpacingMultiple: 1.2,
    margin: 0,
  })

  s.addText('每一条都可点回原帖；面板固定标「精修场景 · 人工核验」。', {
    x: 3.28,
    y: 4.82,
    w: 6.2,
    h: 0.3,
    fontFace: sans,
    fontSize: 9.5,
    color: C.muted,
    margin: 0,
  })

  addFooter(s, 4)
}

// ---------------------------------------------------------------- 5 differentiation
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('他们看「大家怎么想 / 怎么变」，\n我们看「这篇今天还能不能照做」', {
    x: 0.55,
    y: 0.32,
    w: 8.9,
    h: 0.9,
    fontFace: serif,
    fontSize: 20,
    bold: true,
    color: C.ink,
    lineSpacingMultiple: 1.05,
    margin: 0,
  })

  const rows = [
    [
      { text: '维度', options: { bold: true, color: C.card, fill: { color: C.ink } } },
      { text: '普通 AI 问答', options: { bold: true, color: C.card, fill: { color: C.ink } } },
      { text: '知乎时间轴', options: { bold: true, color: C.card, fill: { color: C.ink } } },
      { text: 'Parallax', options: { bold: true, color: C.card, fill: { color: C.ink } } },
      { text: '攻略保鲜期', options: { bold: true, color: C.card, fill: { color: C.green } } },
    ],
    ['起点', '空白搜索框', '一个问题', '一个问题', '你正在看的这一篇'],
    ['单位', '一段新答案', '十几年回答', '立场与共识', 'claim 级差分'],
    ['证据', '向量 / 摘要', '统计 + 标注', '回答原话', '评论区 + 知乎搜索 API'],
    ['输出', '一段话', '看变化', '看懂讨论', '行动清单 + 补丁'],
  ]
  const tableRows = rows.map((row, ri) =>
    row.map((cell, ci) => {
      if (ri === 0) return cell
      const isLast = ci === 4
      return {
        text: cell,
        options: {
          fontSize: 9,
          color: isLast ? C.green : C.soft,
          bold: isLast,
          fill: { color: isLast ? C.greenSoft : C.card },
        },
      }
    }),
  )

  s.addTable(tableRows, {
    x: 0.5,
    y: 1.38,
    w: 9.0,
    h: 3.05,
    colW: [1.05, 1.85, 1.85, 1.85, 2.4],
    border: { type: 'solid', color: C.line, pt: 0.8 },
    fontFace: sans,
    valign: 'middle',
    align: 'left',
    margin: 0.08,
    autoPage: false,
  })

  card(s, { x: 0.55, y: 4.62, w: 8.9, h: 0.55, fill: C.amberSoft, line: C.amberLine })
  s.addText('时间轴发现变化，我们给这一篇打补丁；不是替代，是互补。', {
    x: 0.78,
    y: 4.73,
    w: 8.45,
    h: 0.32,
    fontFace: sans,
    fontSize: 11,
    bold: true,
    color: C.amber,
    margin: 0,
    fit: 'shrink',
  })

  addFooter(s, 5)
}

// ---------------------------------------------------------------- 6 tech
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('两条路径，一条责任边界', {
    x: 0.55,
    y: 0.38,
    w: 8.9,
    h: 0.55,
    fontFace: serif,
    fontSize: 25,
    bold: true,
    color: C.ink,
    margin: 0,
  })

  card(s, { x: 0.55, y: 1.15, w: 4.35, h: 2.05, fill: C.greenSoft, line: C.greenLine })
  s.addText('精修场景 · 离线', { x: 0.78, y: 1.3, w: 3.8, h: 0.3, fontFace: sans, fontSize: 14, bold: true, color: C.green, margin: 0 })
  s.addText('人工核验证据包  →  内置扩展  →  点击秒开', {
    x: 0.78,
    y: 1.72,
    w: 3.9,
    h: 0.35,
    fontFace: mono,
    fontSize: 10,
    bold: true,
    color: C.ink,
    margin: 0,
    fit: 'shrink',
  })
  s.addText('香港开户 / 日本签证\n断网、ngrok 挂掉、官方 API 超时都不影响演示', {
    x: 0.78,
    y: 2.18,
    w: 3.9,
    h: 0.7,
    fontFace: sans,
    fontSize: 9.5,
    color: C.muted,
    lineSpacingMultiple: 1.25,
    margin: 0,
    fit: 'shrink',
  })

  card(s, { x: 5.12, y: 1.15, w: 4.35, h: 2.05, fill: C.amberSoft, line: C.amberLine })
  s.addText('实验模式 · 联网', { x: 5.35, y: 1.3, w: 3.8, h: 0.3, fontFace: sans, fontSize: 14, bold: true, color: C.amber, margin: 0 })
  s.addText('页面正文 + 官方搜索 + DeepSeek  →  claim 抽取', {
    x: 5.35,
    y: 1.72,
    w: 3.9,
    h: 0.35,
    fontFace: mono,
    fontSize: 10,
    bold: true,
    color: C.ink,
    margin: 0,
    fit: 'shrink',
  })
  s.addText('任意知乎页面\n页面固定标「证据有限」；高风险决策以官方公告为准', {
    x: 5.35,
    y: 2.18,
    w: 3.9,
    h: 0.7,
    fontFace: sans,
    fontSize: 9.5,
    color: C.muted,
    lineSpacingMultiple: 1.25,
    margin: 0,
    fit: 'shrink',
  })

  const boxes = [
    ['扩展', 'content script', 0.55],
    ['证据', '本地包 / 官方搜索', 2.9],
    ['结构化', '来源 + 日期 + 置信度', 5.25],
    ['面板', '右侧 560px', 7.6],
  ]
  boxes.forEach(([top, bottom, x]) => {
    card(s, { x, y: 3.55, w: 1.85, h: 0.85, fill: C.card, line: C.line })
    s.addText(top, { x: x + 0.12, y: 3.66, w: 1.6, h: 0.22, fontFace: sans, fontSize: 9, bold: true, color: C.ink, margin: 0 })
    s.addText(bottom, { x: x + 0.12, y: 3.92, w: 1.62, h: 0.38, fontFace: mono, fontSize: 7.5, color: C.muted, margin: 0, fit: 'shrink' })
    if (x < 7.5) {
      s.addShape(pptx.ShapeType.line, { x: x + 1.87, y: 3.97, w: 0.45, h: 0, line: { color: C.green, width: 1.5, endArrowType: 'triangle' } })
    }
  })

  s.addText('不爬虫、不绕过登录；API Secret / Key 只在服务端；官方搜索额度 5000 次/天。', {
    x: 0.55,
    y: 4.68,
    w: 8.9,
    h: 0.3,
    fontFace: sans,
    fontSize: 9.5,
    color: C.muted,
    margin: 0,
  })

  addFooter(s, 6)
}

// ---------------------------------------------------------------- 7 completion
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('赛期内从零做完，下一步做成站内能力', {
    x: 0.55,
    y: 0.38,
    w: 8.9,
    h: 0.55,
    fontFace: serif,
    fontSize: 24,
    bold: true,
    color: C.ink,
    margin: 0,
  })

  s.addText('已完成', { x: 0.55, y: 1.15, w: 1.2, h: 0.28, fontFace: sans, fontSize: 13, bold: true, color: C.green, margin: 0 })
  const done = [
    'MV3 扩展 v0.4.1：560px 面板 / 离线精修 / 实验模式',
    '香港开户 + 日本签证两个精修证据包',
    '知乎官方搜索 + DeepSeek 官方 API',
    '网页完整报告 / 时间线 / AI 复核',
    'GitHub Pages 安装页 + zip + 产品 PDF',
  ]
  done.forEach((text, i) => {
    s.addText('✓', { x: 0.58, y: 1.52 + i * 0.52, w: 0.25, h: 0.3, fontFace: sans, fontSize: 11, bold: true, color: C.green, margin: 0 })
    s.addText(text, { x: 0.9, y: 1.5 + i * 0.52, w: 4.1, h: 0.42, fontFace: sans, fontSize: 9.8, color: C.soft, margin: 0, fit: 'shrink' })
  })

  s.addText('下一步', { x: 5.35, y: 1.15, w: 1.2, h: 0.28, fontFace: sans, fontSize: 13, bold: true, color: C.amber, margin: 0 })
  const next = [
    ['01', '20–50 个高频时效场景'],
    ['02', '高风险主题强制查官方来源'],
    ['03', '知乎 OAuth：收藏夹 / 高赞回答体检'],
    ['04', '创作者一键补丁 + 订阅提醒'],
    ['05', '和知乎搜索 / 开放平台合作，做站内「保鲜度」标识'],
  ]
  next.forEach(([n, text], i) => {
    s.addText(n, { x: 5.38, y: 1.52 + i * 0.52, w: 0.3, h: 0.22, fontFace: mono, fontSize: 9, bold: true, color: C.amber, margin: 0 })
    s.addText(text, { x: 5.72, y: 1.5 + i * 0.52, w: 3.6, h: 0.42, fontFace: sans, fontSize: 9.8, color: C.soft, margin: 0, fit: 'shrink' })
  })

  card(s, { x: 0.55, y: 4.45, w: 8.9, h: 0.62, fill: C.ink, line: C.ink })
  s.addText('12/16 12:00 提交 PPT + 逐字稿 + 本地源码   ·   12/19 9:00 彩排 / 13:30 路演', {
    x: 0.8,
    y: 4.57,
    w: 8.4,
    h: 0.36,
    fontFace: sans,
    fontSize: 10.5,
    bold: true,
    color: C.card,
    margin: 0,
    fit: 'shrink',
  })

  addFooter(s, 7)
}

// ---------------------------------------------------------------- 8 closing
{
  const s = pptx.addSlide()
  s.background = { color: C.ink }

  s.addText('我们不是再写一篇攻略，\n是给旧攻略做审稿。', {
    x: 0.75,
    y: 1.05,
    w: 8.5,
    h: 1.75,
    fontFace: serif,
    fontSize: 30,
    bold: true,
    color: C.card,
    lineSpacingMultiple: 1.2,
    margin: 0,
  })

  s.addText('高赞不等于最新；补丁也会过期，所以持续复核。', {
    x: 0.8,
    y: 3.0,
    w: 8.2,
    h: 0.4,
    fontFace: sans,
    fontSize: 13,
    color: 'C9C2B3',
    margin: 0,
  })

  s.addText('攻略保鲜期 · GuideFresh', {
    x: 0.8,
    y: 4.15,
    w: 4.2,
    h: 0.3,
    fontFace: sans,
    fontSize: 12,
    bold: true,
    color: C.greenSoft,
    margin: 0,
  })
  s.addText('vazabokihi43114-sudo.github.io/guide-freshness/extension/', {
    x: 0.8,
    y: 4.48,
    w: 6.8,
    h: 0.25,
    fontFace: mono,
    fontSize: 8.5,
    color: 'E1F1E9',
    margin: 0,
  })
  s.addText('github.com/vazabokihi43114-sudo/guide-freshness', {
    x: 0.8,
    y: 4.75,
    w: 6.8,
    h: 0.25,
    fontFace: mono,
    fontSize: 8.5,
    color: 'E1F1E9',
    margin: 0,
  })

  s.addText('谢谢', {
    x: 7.3,
    y: 4.35,
    w: 2.1,
    h: 0.4,
    fontFace: serif,
    fontSize: 26,
    bold: true,
    color: C.card,
    align: 'right',
    margin: 0,
  })

  addFooter(s, 8, true)
}

// 注意：这是旧的 8 页生成脚本，不会包含手工修改后的 5 页版；
// 输出到 generated 文件，避免覆盖 docs/finals/攻略保鲜期-决赛路演.pptx。
const out = resolve(root, 'docs/finals/攻略保鲜期-决赛路演-generated.pptx')
console.warn('注意：旧 8 页生成脚本，不会覆盖当前手改版 PPT；输出到', out)
await pptx.writeFile({ fileName: out })
console.log('wrote', out)
