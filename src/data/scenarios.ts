export type Verdict = 'expired' | 'disputed' | 'valid'
export type SourceKind = 'old' | 'comment' | 'new' | 'official'
export type DiffSeverity = 'high' | 'medium' | 'low'

export interface DiffEvidence {
  id?: string
  label: string
  date: string
  url: string
}

export interface DiffItem {
  id: string
  severity: DiffSeverity
  oldQuote: string
  newQuote: string
  change: string
  impact: string
  action: string
  claimType?: 'absolute' | 'scope' | 'fact' | 'experience'
  usefulPart?: string
  evidence: DiffEvidence[]
  verdict?: Verdict
}

export interface EvidenceSource {
  kind: SourceKind
  label: string
  author: string
  date: string
  quote: string
  url: string
  meta?: string
}

export interface Claim {
  id: string
  index: string
  title: string
  verdict: Verdict
  oldClaim: string
  currentReality: string
  patch: string
  confidence: number
  sources: EvidenceSource[]
}

export interface GuideStep {
  text: string
  verdict: Verdict
  claimId?: string
  note?: string
}

export interface CommentHighlight {
  author: string
  date: string
  quote: string
  url: string
  takeaway: string
}

export interface TimelineEvent {
  date: string
  label: string
  kind: SourceKind
  text: string
}

export interface Scenario {
  id: string
  tab: string
  query: string
  badge: string
  guideTitle: string
  author: string
  date: string
  likes: number
  comments: number
  url: string
  scope: string
  summary: string
  intro: string
  commentLede: string
  diffTitle: string
  diffSummary: string
  diffs: DiffItem[]
  checklist: string[]
  steps: GuideStep[]
  claims: Claim[]
  commentHighlights: CommentHighlight[]
  timeline: TimelineEvent[]
  searchTerms: string[]
}

export const scenarios: Scenario[] = [
  {
    id: 'hk-bank',
    tab: '香港银行开户',
    query: '香港银行开户',
    badge: '2024 年高赞 · 仍在搜索前排',
    guideTitle: '香港银行开户收紧，目前什么银行开户比较方便？',
    author: '幄诠',
    date: '2024-07-22',
    likes: 272,
    comments: 81,
    url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
    scope: '内地居民 · 个人账户 · 汇丰 / 中银 / 虚拟银行',
    summary:
      '这篇 2024 年的高赞回答，核心结论在 2025–2026 年已经反复变化：开户不是一句“更容易”或“更难”，而是按银行、账户、渠道和月份拆开。',
    intro:
      '“都是很老的回答，不适用了。现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。”',
    commentLede:
      '这些评论不是“情绪”，而是能改变结论的实操差异。但它们也会过期：作者在 2024-12 还说“没有收紧”，2025-06 汇丰就关了线下普通户，2025-11 线上又重开。我们把日期、原文和新证据放在同一条时间线上。',
    diffTitle: '这篇 2024 高赞，已经被 2025–2026 年的 3 次变化推翻',
    diffSummary:
      '它说的“容易、四件套、walk in”都只对当时的某些银行成立。今天照着做，最容易卡在：汇丰 One 的线上/线下路径、1 万港币管理费，以及中银/工银的材料。',
    diffs: [
      {
        id: 'hk-d1',
        severity: 'high',
        oldQuote:
          '现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。',
        newQuote:
          '2025-06 汇丰线下停开内地居民 One；2025-11 App 恢复线上申请，90 天内赴港激活；2026-01 非港 ID 新户需维持 1 万港币，否则每月 100 港币。',
        change: '从“敞开怀抱”变成“按银行、账户、渠道、月份拆开”。',
        impact:
          '照着旧帖直接去网点，可能被拒，或只能开 100 万港币的卓越理财。',
        action:
          '先在 HSBC HK App 试线上申请 One；备 1 万港币余额；同时准备中银/众安备选。',
        evidence: [
          {
            label: '2025-06 汇丰线下收紧',
            date: '2025-06',
            url: 'https://zhuanlan.zhihu.com/p/1919421326759801036',
          },
          {
            label: '2025-11 汇丰官方线上开户教程',
            date: '2025-11',
            url: 'https://forms.hsbc.com.hk/content/dam/hsbc/hk/sc/docs/international/remoteeep-guidance.pdf',
          },
          {
            label: '2026-01 汇丰 One 管理费（官方）',
            date: '2026-01-01',
            url: 'https://www.hsbc.com.hk/zh-hk/ways-to-bank/mobile-apps/banking/account-opening/',
          },
        ],
      },
      {
        id: 'hk-d2',
        severity: 'high',
        oldQuote:
          '开户条件：身份证、港澳通行证、过关小票、手机开通漫游。',
        newQuote:
          '2025-01 评论区：中行要流水；2025-10 评论：工银亚洲要工作/学习/居住证明；汇丰 One 还可能看地址证明/NFC。',
        change: '“四件套”只对部分银行成立。',
        impact:
          '材料不齐，白跑一趟；到柜台才发现要流水/工作证明。',
        action:
          '按银行拆清单：近 6 个月流水、地址证明、工作/学习/居住证明、NFC 手机都带上。',
        evidence: [
          {
            label: '旧回答评论区：中行要流水',
            date: '2025-01-06',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
          },
          {
            label: '旧回答评论区：工银亚洲要证明',
            date: '2025-10',
            url: 'https://www.zhihu.com/question/570423071/answer/1954243712226948693',
          },
          {
            label: '2026-05 金管局通函（投资账户）',
            date: '2026-05-22',
            url: 'https://www.cnstock.com/commonDetail/721282',
          },
        ],
      },
      {
        id: 'hk-d3',
        severity: 'medium',
        oldQuote:
          '汇丰、中银香港可以 walk in 去开通，招商永隆、南洋商业、恒生需要预约。',
        newQuote:
          '2026 热门分行预约紧张；中银要公众号提前约；汇丰线下主要办卓越理财。',
        change: 'walk in 不是默认路径，预约/线上申请才是。',
        impact: '排队几小时仍可能办不了，行程被拖死。',
        action: '先线上申请或预约，再赴港；把 walk in 当 Plan B。',
        evidence: [
          {
            label: '2024-06 评论区 walk in 亲测',
            date: '2024-06-25',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
          },
          {
            label: '2025-01 作者补充：可线上办',
            date: '2025-01-14',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
          },
          {
            label: '2026 预约提示',
            date: '2026',
            url: 'https://www.zhihu.com/search?q=%E9%A6%99%E6%B8%AF%E9%93%B6%E8%A1%8C%E5%BC%80%E6%88%B7',
          },
        ],
      },
    ],
    checklist: [
      '先确定银行 + 账户类型：汇丰 One / 卓越理财 / 中银储蓄 / 众安',
      '汇丰 One 先试 HSBC HK App 线上申请，保存参考编号，90 天内赴港激活',
      '备 1 万港币余额，避免 2026 年新户每月 100 港币管理费',
      '中银/工银备近 6 个月流水、地址证明、工作/学习/居住证明',
      '热门分行先预约；不要把 walk in 当默认路径',
      '开投资账户另备资金来源声明（2026-05 金管局通函）',
    ],
    steps: [
      {
        text: '现在开户很容易，香港银行敞开怀抱欢迎内地人。',
        verdict: 'expired',
        claimId: 'hk-1',
        note: '2025–2026 年政策与门槛已变',
      },
      {
        text: '建议一定要开汇丰、中银香港两个银行。',
        verdict: 'disputed',
        claimId: 'hk-2',
        note: '两家都已收紧，且路径不同',
      },
      {
        text: '虚拟银行只需在 APP 上开通，限制条件是需在香港，每个 10 分钟搞定。',
        verdict: 'valid',
        claimId: 'hk-3',
        note: '仍成立，但“10 分钟”取决于网络与证件',
      },
      {
        text: '开户条件：身份证、港澳通行证、过关小票、手机开通漫游。',
        verdict: 'disputed',
        claimId: 'hk-2',
        note: '汇丰 One 可能够；工银亚洲等要工作/学习/居住证明',
      },
      {
        text: '汇丰、中银香港可以 walk in 去开通，招商永隆、南洋商业、恒生需要预约。',
        verdict: 'disputed',
        claimId: 'hk-4',
        note: '线上申请与预约规则已变化',
      },
    ],
    claims: [
      {
        id: 'hk-1',
        index: '01',
        title: '“开户很容易、低门槛”已经过期，但也不是“只能 100 万”',
        verdict: 'expired',
        oldClaim:
          '现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。',
        currentReality:
          '2024-12 作者还说“没有收紧”；2025-06 汇丰线下停开内地居民汇丰 One，只留卓越理财（100 万港币）；2025-11 汇丰 App 又恢复内地线上申请 One，90 天内赴港激活；2026-01 起新开户非港 ID 需维持 1 万港币，否则每月 100 港币；2026-05-22 金管局通函后，中银香港、东亚等收紧储蓄/投资账户。结论不是“更容易”或“更难”，而是按银行、账户、渠道、月份拆开。',
        patch:
          '先查目标银行当月公告和 App 实际界面：汇丰 One 可试线上申请 + 赴港激活，但备好 1 万港币余额；中银/东亚按工作、学习、居住证明准备；至少留 2 家备选。',
        confidence: 0.9,
        sources: [
          {
            kind: 'old',
            label: '旧高赞原文',
            author: '幄诠',
            date: '2024-07-22',
            quote:
              '都是很老的回答，不适用了。现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
            meta: '272 赞同 · 81 评论',
          },
          {
            kind: 'comment',
            label: '作者在评论区的判断',
            author: '幄诠',
            date: '2024-12-16',
            quote:
              '没有收紧，抓紧办。开户时顺便开通银行的股票户，回来后开不了。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
            meta: '同一回答评论区 · 8 赞',
          },
          {
            kind: 'new',
            label: '2025-06 线下收紧',
            author: '知乎专栏',
            date: '2025-06-20',
            quote:
              '2025 年 6 月 10 日起，汇丰香港停止为内地居民线下办理汇丰 ONE 账户，仅开放需维持 100 万港币理财总值的卓越理财账户。',
            url: 'https://zhuanlan.zhihu.com/p/1919421326759801036',
            meta: '线下渠道；2025-11 线上重新开放',
          },
          {
            kind: 'new',
            label: '2025-11 线上重开（汇丰官方）',
            author: 'HSBC HK',
            date: '2025-11',
            quote:
              '身处内地可通过 HSBC HK App 递交开户申请，提交后 90 天内前往香港并通过 App 激活，无需亲临分行。',
            url: 'https://forms.hsbc.com.hk/content/dam/hsbc/hk/sc/docs/international/remoteeep-guidance.pdf',
            meta: '汇丰香港官方开户教程 PDF',
          },
          {
            kind: 'new',
            label: '2026-01 管理费新规（汇丰官方）',
            author: 'HSBC HK',
            date: '2026-01-01',
            quote:
              '2026 年 1 月 1 日或之后新开户的非香港身份证持有人，汇丰 One 需维持过去三个月平均 1 万港币全面理财总值，否则每月收取 100 港币低额结存服务费。',
            url: 'https://www.hsbc.com.hk/zh-hk/ways-to-bank/mobile-apps/banking/account-opening/',
            meta: '汇丰香港官网 · 2026 年生效',
          },
          {
            kind: 'new',
            label: '2026-05 投资账户通函',
            author: '上海证券报',
            date: '2026-05-22',
            quote:
              '香港金管局向银行发出通函：内地客户新开投资账户须书面声明资金来自内地以外合法来源；普通储蓄、往来定期存款、支付、贷款及信用卡等非投资功能不在适用范围。',
            url: 'https://www.cnstock.com/commonDetail/721282',
            meta: '金管局 5 月 22 日通函',
          },
          {
            kind: 'official',
            label: '香港金管局（官方入口）',
            author: 'HKMA',
            date: '持续更新',
            quote: '监管通函与认可机构名单以金管局官网为准。',
            url: 'https://www.hkma.gov.hk/',
          },
        ],
      },
      {
        id: 'hk-2',
        index: '02',
        title: '“只要身份证 + 通行证 + 小票”只对部分银行成立',
        verdict: 'disputed',
        oldClaim:
          '开户条件：身份证、港澳通行证、过关小票、手机开通漫游。',
        currentReality:
          '汇丰 One 线上申请可能只需要这些；但同一篇旧回答的评论区里，2025-01 已有人说中行要流水证明；其他银行（工银亚洲等）还会要工作证明、学习证明或香港居住证明。把“汇丰经验”当成“所有银行规则”，就会白跑。',
        patch:
          '按银行拆分材料清单：汇丰/中银/虚拟银行分别准备；把“工作证明、学习证明、地址证明”放进备选包。',
        confidence: 0.78,
        sources: [
          {
            kind: 'old',
            label: '旧高赞原文',
            author: '幄诠',
            date: '2024-07-22',
            quote:
              '开户条件：身份证、港澳通行证、过关小票、手机开通漫游。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
          },
          {
            kind: 'comment',
            label: '同一评论区的新信号',
            author: '人类高质量男性',
            date: '2025-01-06',
            quote:
              '上次去了，结果中行要流水证明（比如信用卡账单之类的）。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
            meta: '旧回答评论区',
          },
          {
            kind: 'comment',
            label: '跨帖评论补充',
            author: '知乎用户',
            date: '2025-10-03',
            quote:
              '刚从香港返回深圳，汇丰 one 和答主说的一致，还是容易开的。像工银亚洲和有些银行开不了，卡得很严，需要工作证明或学习证明或其他香港的居住证明才能开。',
            url: 'https://www.zhihu.com/question/570423071/answer/1954243712226948693',
            meta: '同问题下 735 赞同回答的评论区',
          },
          {
            kind: 'new',
            label: '2026 年银行差异',
            author: '知乎专栏',
            date: '2026-06',
            quote:
              '开户门槛显著提高，但成功依然可行，关键在于选对银行、备齐材料、合理陈述。',
            url: 'https://zhuanlan.zhihu.com/p/2048340795086870077',
          },
        ],
      },
      {
        id: 'hk-3',
        index: '03',
        title: '“虚拟银行 10 分钟”仍成立，但前提被低估',
        verdict: 'valid',
        oldClaim:
          '虚拟银行只需在 APP 上开通，限制条件是需在香港，每个 10 分钟搞定。',
        currentReality:
          '“必须在香港”仍然成立；部分虚拟银行还要求连接香港本地 Wi-Fi / 定位在港，证件拍照、NFC、内地银行卡验证都可能卡住，“10 分钟”是理想情况。',
        patch:
          '到港后再下载/打开银行 APP，连本地 Wi-Fi，提前准备 NFC 手机、内地一类卡和漫游短信；把虚拟银行作为保底，不要作为唯一方案。',
        confidence: 0.84,
        sources: [
          {
            kind: 'old',
            label: '旧高赞原文',
            author: '幄诠',
            date: '2024-07-22',
            quote:
              '虚拟银行只需在 APP 上开通，限制条件是需在香港，每个 10 分钟搞定。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
          },
          {
            kind: 'new',
            label: '2026 年实操补充',
            author: '知乎专栏',
            date: '2026-09',
            quote:
              '众安银行开户时手机必须连接香港本地 Wi-Fi，定位在香港境内才能提交申请；人到了之后，所有流程都可以在手机上完成。',
            url: 'https://zhuanlan.zhihu.com/p/2029501037568893388',
          },
        ],
      },
      {
        id: 'hk-4',
        index: '04',
        title: '“汇丰/中银可以 walk in”需要重新确认',
        verdict: 'disputed',
        oldClaim:
          '汇丰、中银香港可以 walk in 去开通，招商永隆、南洋商业、恒生需要预约。',
        currentReality:
          '2024 年评论区仍有人 walk in 成功（排队 15 分钟、30 分钟办完）；2025 年作者补充“中银/汇丰也可以线上办，但申请时人要在香港”；2026 年热门分行预约紧张，有攻略建议提前 7 个工作日、每天 0 点蹲回流号。walk in 是否可行取决于分行与当天客流。',
        patch:
          '先预约再赴港；把“线上申请 + 线下预约”做成双保险；不要把 walk in 当成默认路径。',
        confidence: 0.72,
        sources: [
          {
            kind: 'old',
            label: '旧高赞原文',
            author: '幄诠',
            date: '2024-07-22',
            quote:
              '汇丰、中银香港可以 walk in 去开通，招商永隆、南洋商业、恒生需要预约。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
          },
          {
            kind: 'comment',
            label: '2024 年 walk in 亲测',
            author: '安玉',
            date: '2024-06-25',
            quote:
              '我的预约时间没到，现场排队取号办的，排了 15 分钟左右……30 分钟就办完了。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
            meta: '旧回答评论区',
          },
          {
            kind: 'comment',
            label: '2025 年作者补充',
            author: '幄诠',
            date: '2025-01-14',
            quote:
              '换个分行。汇丰去看看，虚拟银行线上申请。另外中银和汇丰也可以线上办，当然申请时人也要在香港才行。',
            url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
            meta: '旧回答评论区',
          },
          {
            kind: 'new',
            label: '2026 年预约提示',
            author: '知乎 AI 摘要 / 攻略',
            date: '2026',
            quote:
              '中银香港预约渠道是公众号「中银香港微服务」，提前 7 个工作日在每天 0 点蹲号，0:15 左右常有回流号。',
            url: 'https://www.zhihu.com/search?q=%E9%A6%99%E6%B8%AF%E9%93%B6%E8%A1%8C%E5%BC%80%E6%88%B7',
            meta: 'AI 摘要，需以银行官方为准',
          },
        ],
      },
    ],
    commentHighlights: [
      {
        author: '安玉',
        date: '2024-06-25',
        quote:
          '2024.06.24 香港开卡亲测。我的预约时间没到，现场排队取号办的，排了 15 分钟左右……30 分钟就办完了。存了 1000hkd，当场下卡和密码纸。',
        url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
        takeaway: '2024 年的亲测有效，但它只能证明 2024 年；2025 年后银行政策已变。',
      },
      {
        author: '幄诠（作者）',
        date: '2024-12-16',
        quote: '没有收紧，抓紧办。开户时顺便开通银行的股票户，回来后开不了。',
        url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
        takeaway:
          '作者在 2024 年底仍判断“没有收紧”；2025 年 6 月汇丰关闭普通账户通道，说明评论区判断也会过期。',
      },
      {
        author: '人类高质量男性',
        date: '2025-01-06',
        quote: '上次去了，结果中行要流水证明（比如信用卡账单之类的）。',
        url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
        takeaway: '同一评论区里，已经出现“中行要流水”的新信号；正文没写。',
      },
      {
        author: '幄诠（作者）',
        date: '2025-01-14',
        quote:
          '换个分行。汇丰去看看，虚拟银行线上申请。另外中银和汇丰也可以线上办，当然申请时人也要在香港才行。',
        url: 'https://www.zhihu.com/question/296398067/answer/3526080477',
        takeaway: '作者补充了线上办理，但强调“人在香港”；这是正文没有的路径差异。',
      },
    ],
    timeline: [
      {
        date: '2024-07-22',
        label: '正文',
        kind: 'old',
        text: '“现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。”',
      },
      {
        date: '2024-12-16',
        label: '作者评论',
        kind: 'comment',
        text: '“没有收紧，抓紧办。”',
      },
      {
        date: '2025-01-06',
        label: '读者评论',
        kind: 'comment',
        text: '“上次去了，结果中行要流水证明（比如信用卡账单）。”',
      },
      {
        date: '2025-06-10',
        label: '新文章',
        kind: 'new',
        text: '汇丰线下停开内地居民汇丰 One，只留 100 万港币的卓越理财。',
      },
      {
        date: '2025-11-24',
        label: '新文章',
        kind: 'new',
        text: '汇丰 App 恢复内地线上申请 One，90 天内赴港激活即可。',
      },
      {
        date: '2026-01-01',
        label: '新文章',
        kind: 'new',
        text: '非港 ID 新开户 One 需维持 1 万港币，否则每月 100 港币。',
      },
      {
        date: '2026-05-22',
        label: '新文章',
        kind: 'new',
        text: '金管局通函收紧投资账户；中银香港、东亚等收紧开户审核。',
      },
    ],
    searchTerms: ['香港', '港卡', '开户', '银行', '汇丰', '中银', '众安'],
  },
  {
    id: 'japan-visa',
    tab: '日本签证',
    query: '日本签证',
    badge: '2023 年攻略 · 65 赞同 · 18 评论',
    guideTitle: '2023年最新日本旅游签证办理办法',
    author: '中日网日本留学网',
    date: '2023-03-16',
    likes: 65,
    comments: 18,
    url: 'https://zhuanlan.zhihu.com/p/614535113',
    scope: '中国内地护照 · 日本短期旅游签 · 2023 版材料清单',
    summary:
      '这篇 2023 年的材料清单仍在搜索前排，但 2025 年春季起日本已面向中国公民新设 10 年多次签，2026-07-01 起签证费上调；单次签材料有简化，但在职证明并非全国统一取消。',
    intro:
      '“在职人员提供在职证明原件加盖公章和营业执照复印件加盖公章……银行存款证明（十万元冻结三个月，单次尽可能提供，三年五年必备）。”',
    commentLede:
      '这些评论不是“情绪”，而是能改变结论的实操差异。但它们也会过期：2023 年还在争论“75 所还是 1243 所高校”，2024-12 日本又宣布 10 年签、2026-07 签证费上调。我们把日期、原文和新证据放在同一条时间线上。',
    diffTitle: '这篇 2023 清单，和 2026 年的日本签证差在哪',
    diffSummary:
      '它把“在职证明 + 10 万冻结”写成了统一答案；2026 年单次签对部分人群简化、10 年签已实施、费用也涨了。真正要确认的是：领区 + 签证类型 + 你的身份。',
    diffs: [
      {
        id: 'jp-d1',
        severity: 'high',
        oldQuote:
          '在职人员提供在职证明原件加盖公章和营业执照复印件加盖公章。',
        newQuote:
          '2026 单次签对部分人群可免（65 岁以上/自由职业/学生等）；上班族、部分领区和代办仍可能要求；必须通过指定代办。',
        change: '从“人人都要”变成“看身份/领区/代办”。',
        impact: '要么多跑一趟开证明，要么被代办退回。',
        action:
          '先问领区和代办；上班族备盖章在职证明，自由职业备流水/存款/纳税。',
        evidence: [
          {
            label: '2026 单次签简化解读',
            date: '2026-06-16',
            url: 'https://zhuanlan.zhihu.com/p/2050262759431059368',
          },
          {
            label: '2026 反向提醒：不要理解成全国取消',
            date: '2026-06-16',
            url: 'https://m.sohu.com/a/1037721647_122844790/',
          },
          {
            label: '日本驻华大使馆（官方）',
            date: '持续更新',
            url: 'https://www.cn.emb-japan.go.jp/',
          },
        ],
      },
      {
        id: 'jp-d2',
        severity: 'high',
        oldQuote:
          '银行存款证明：十万元冻结三个月，单次尽可能提供，三年五年必备。',
        newQuote:
          '2026 单次签财力证明更灵活（流水/存款二选一）；五年/十年签门槛更高，五年常见流水 50 万。',
        change: '不是所有签证都冻结 10 万。',
        impact:
          '资金被冻结/准备错类型；五年签按单次标准准备会被拒。',
        action:
          '按签证类型准备：单次流水或存款；五年/十年备更高流水/纳税。',
        evidence: [
          {
            label: '2026 财力证明变化',
            date: '2026-06-16',
            url: 'https://zhuanlan.zhihu.com/p/2050252758071222796',
          },
          {
            label: '2026 五年签实测',
            date: '2026-06-25',
            url: 'https://zhuanlan.zhihu.com/p/2053437116550591019',
          },
          {
            label: '日本驻华大使馆（官方）',
            date: '持续更新',
            url: 'https://www.cn.emb-japan.go.jp/',
          },
        ],
      },
      {
        id: 'jp-d3',
        severity: 'medium',
        oldQuote: '照这份 2023 材料清单准备即可。',
        newQuote:
          '2024-12 宣布、2025 春季起 10 年多次签；2026-07-01 签证费上调：单次 715 元，多次 1430 元（领馆费）。',
        change: '清单和费用都变了。',
        impact: '预算错/漏新要求。',
        action:
          '查最新领区清单；按 715/1430 元领馆费 + 代办服务费预估。',
        evidence: [
          {
            label: '10 年多次签（2025 春季实施）',
            date: '2024-12-25',
            url: 'https://cn.inform.kz/news/ribenjiangmianzhongguode10nianduo-81d1fb/',
          },
          {
            label: '2026-07-01 签证费（官方）',
            date: '2026-07-01',
            url: 'https://www.shanghai.cn.emb-japan.go.jp/itpr_ja/11_000001_00633.html',
          },
          {
            label: '日本驻华大使馆（官方）',
            date: '持续更新',
            url: 'https://www.cn.emb-japan.go.jp/',
          },
        ],
      },
    ],
    checklist: [
      '先确认领区 + 签证类型（单次/三年/五年/十年）',
      '单次签先问代办是否免在职证明；上班族仍备盖章件',
      '财力证明按领区：流水/存款二选一，或更高门槛',
      '费用按 715/1430 元领馆费 + 代办服务费预估',
      '10 年签 2025 春季已实施，但主要面向高收入/资产人群',
      '所有材料以指定代办最新清单为准',
    ],
    steps: [
      {
        text: '单次签条件：年薪 10 万 / 国际信用卡金卡 / 指定 1243 所高校 / 月薪 4000–6000。',
        verdict: 'disputed',
        claimId: 'jp-1',
        note: '条件仍可参考，但“指定高校/收入”口径已变化',
      },
      {
        text: '在职人员必须提供在职证明原件 + 营业执照复印件。',
        verdict: 'disputed',
        claimId: 'jp-2',
        note: '65 岁以上/部分人群可免；上班族和部分领区仍可能要求',
      },
      {
        text: '银行存款证明：十万元冻结三个月，单次尽可能提供，三年五年必备。',
        verdict: 'disputed',
        claimId: 'jp-3',
        note: '财力证明更灵活；不同签证类型/领区差异大',
      },
      {
        text: '六个月工资卡流水单。',
        verdict: 'valid',
        claimId: 'jp-3',
        note: '仍是常见材料，但流水金额要求看领区与签证类型',
      },
      {
        text: '照这份 2023 材料清单准备即可。',
        verdict: 'expired',
        claimId: 'jp-4',
        note: '10 年签 2025 春季已推出；2026-07 费用上调、材料局部简化',
      },
    ],
    claims: [
      {
        id: 'jp-1',
        index: '01',
        title: '“指定高校 / 年薪 10 万”不是 2026 的唯一口径',
        verdict: 'disputed',
        oldClaim:
          '90 天单次签：年薪 10 万、国际信用卡金卡、指定 1243 所高校本科以上、月薪 4000–6000，符合其一可申请。',
        currentReality:
          '2026 年单次签仍在看“真实性与财力”，但“指定高校”名单、收入口径、是否需要工作证明，会随领区和签证类型变化。旧文把条件写成了固定清单。',
        patch:
          '先确定“领区 + 签证类型 + 护照情况”，再查该领区最新材料；不要把 2023 年的 1243 所名单当成 2026 年标准。',
        confidence: 0.76,
        sources: [
          {
            kind: 'old',
            label: '旧攻略原文',
            author: '中日网日本留学网',
            date: '2023-03-16',
            quote:
              '单次签申请条件（符合其中之一可申请）：1. 年薪 10 万申请者；2. 国际信用卡金卡持有者；3. 指定 1243 所高校本科以上在校或 3 年内毕业者；4. 企事业单位月薪 4000–6000 以上申请者。',
            url: 'https://zhuanlan.zhihu.com/p/614535113',
            meta: '65 赞同 · 18 评论',
          },
          {
            kind: 'comment',
            label: '评论区补充',
            author: '知乎用户',
            date: '2023-05-12',
            quote:
              '之前只有 75 所学校，后来才放开所有中国大学。',
            url: 'https://zhuanlan.zhihu.com/p/614535113',
          },
          {
            kind: 'new',
            label: '2026 年办签趋势',
            author: '知乎专栏',
            date: '2026-06-24',
            quote:
              '2026 年的办签大趋势是看重“真实性”。没有在职证明，真的不等于办不了签证。',
            url: 'https://zhuanlan.zhihu.com/p/2053154629525958995',
          },
        ],
      },
      {
        id: 'jp-2',
        index: '02',
        title: '“在职证明是硬门槛”只对部分人成立',
        verdict: 'disputed',
        oldClaim:
          '在职人员提供在职证明原件加盖公章和营业执照复印件加盖公章。',
        currentReality:
          '2026 年多条攻略称单次签材料简化：65 岁以上可免在职证明，自由职业/学生可用流水、存款、纳税等替代；但上班族、部分领区和代办仍可能要求在职证明。日本签证必须通过指定代办递交，不能把“取消了”理解成全国统一免交。',
        patch:
          '先问清“领区 + 代办 + 身份”：上班族备在职证明；自由职业/学生准备流水、存款、纳税等替代材料；不要因为看到“取消”就空手去递。',
        confidence: 0.72,
        sources: [
          {
            kind: 'old',
            label: '旧攻略原文',
            author: '中日网日本留学网',
            date: '2023-03-16',
            quote:
              '在职人员提供在职证明原件加盖公章和营业执照复印件加盖公章。',
            url: 'https://zhuanlan.zhihu.com/p/614535113',
          },
          {
            kind: 'new',
            label: '2026 年简化解读',
            author: '知乎专栏',
            date: '2026-06-16',
            quote:
              '单次旅游签证已经取消了在职证明的强制要求。也就是说，你有没有正式工作、公司给不给开证明，已经不是硬性门槛了。',
            url: 'https://zhuanlan.zhihu.com/p/2050262759431059368',
            meta: '自媒体解读，需与领区/代办核对',
          },
          {
            kind: 'new',
            label: '2026 年反向提醒',
            author: '搜狐 · 签证解读',
            date: '2026-06-16',
            quote:
              '不要简单理解成“取消了”。如果你是稳定上班族，在职证明依然是很有价值的材料；是否需要提交，要看身份、领区和材料路径。',
            url: 'https://m.sohu.com/a/1037721647_122844790/',
            meta: '与上一条冲突，故标“存疑”',
          },
          {
            kind: 'official',
            label: '日本驻华大使馆（官方入口）',
            author: 'Embassy of Japan in China',
            date: '持续更新',
            quote: '签证材料与领区要求以使馆/领馆及指定代办最新通知为准。',
            url: 'https://www.cn.emb-japan.go.jp/',
          },
        ],
      },
      {
        id: 'jp-3',
        index: '03',
        title: '“10 万冻结 3 个月”不是所有签证的统一答案',
        verdict: 'disputed',
        oldClaim:
          '银行存款证明：十万元冻结三个月，单次尽可能提供，三年五年必备；六个月工资卡流水单。',
        currentReality:
          '2026 年多条办签攻略称单次签财力证明更灵活（银行流水和存款证明可二选一），但领区/代办执行不同；三年/五年/十年签的门槛也不同，例如五年签常见“流水 50 万起步”。旧文把“10 万冻结 3 个月”写成了统一答案。',
        patch:
          '按签证类型拆：单次签看流水/存款二选一；五年/十年签再核对更高门槛；先问清领区与代办，不要拿一份 2023 清单套所有签证。',
        confidence: 0.82,
        sources: [
          {
            kind: 'old',
            label: '旧攻略原文',
            author: '中日网日本留学网',
            date: '2023-03-16',
            quote:
              '银行存款证明（十万元冻结三个月，单次尽可能提供，三年五年必备）；六个月工资卡流水单。',
            url: 'https://zhuanlan.zhihu.com/p/614535113',
          },
          {
            kind: 'new',
            label: '2026 年财力证明变化',
            author: '知乎专栏',
            date: '2026-06-16',
            quote:
              '单次旅游签证已经取消了在职证明的强制要求；财力证明现在灵活性高多了，可以在银行流水和存款证明里二选一。',
            url: 'https://zhuanlan.zhihu.com/p/2050252758071222796',
          },
          {
            kind: 'new',
            label: '2026 年五年签实测',
            author: '知乎专栏',
            date: '2026-06-25',
            quote:
              '流水 50 万起步，在职证明能开尽量开。如果实在没有在职证明，存款和纳税得足够硬。',
            url: 'https://zhuanlan.zhihu.com/p/2053437116550591019',
          },
        ],
      },
      {
        id: 'jp-4',
        index: '04',
        title: '“照 2023 清单准备”已经不够',
        verdict: 'expired',
        oldClaim:
          '按这份 2023 年材料清单准备即可。',
        currentReality:
          '2024-12 日本宣布、2025 年春季起面向中国公民新设 10 年多次旅游签（主要面向高收入/资产人群）；2026-07-01 起签证费上调：单次领馆费 145→715 元，多次 285→1430 元；单次签材料有局部简化，但领区/代办差异大。照 2023 清单准备，可能多做无用功，也可能漏掉新要求。',
        patch:
          '把“年份 + 领区 + 签证类型”写进搜索条件；先看 2026 年使领馆/指定代办清单，再用 2023 年清单做补充。费用按 715/1430 元领馆费 + 代办服务费预估。',
        confidence: 0.9,
        sources: [
          {
            kind: 'old',
            label: '旧攻略原文',
            author: '中日网日本留学网',
            date: '2023-03-16',
            quote:
              '2023 年最新日本旅游签证办理办法：在职证明、十万存款、六个月流水……',
            url: 'https://zhuanlan.zhihu.com/p/614535113',
          },
          {
            kind: 'new',
            label: '10 年多次签（2025 春季实施）',
            author: '日本经济新闻',
            date: '2024-12-25',
            quote:
              '日本面向中国公民新设有效期 10 年的旅游签证，主要面向高收入人群；团体旅游签停留天数从 15 天延长至 30 天，预计 2025 年春季开始实施。',
            url: 'https://cn.inform.kz/news/ribenjiangmianzhongguode10nianduo-81d1fb/',
            meta: '2024-12 宣布，2025 春季实施',
          },
          {
            kind: 'official',
            label: '2026-07-01 签证费（官方）',
            author: '日本驻上海总领事馆',
            date: '2026-07-01',
            quote:
              '2026 年 7 月 1 日以后：单次签证 715 元（此前 145 元），多次签证 1430 元（此前 285 元）；代办机构可能另行收取服务费。',
            url: 'https://www.shanghai.cn.emb-japan.go.jp/itpr_ja/11_000001_00633.html',
          },
          {
            kind: 'official',
            label: '日本驻华大使馆（官方入口）',
            author: 'Embassy of Japan in China',
            date: '持续更新',
            quote: '签证类型、费用与领区要求以使馆/领馆最新公告为准。',
            url: 'https://www.cn.emb-japan.go.jp/',
          },
        ],
      },
    ],
    commentHighlights: [
      {
        author: '知乎用户',
        date: '2023-05-12',
        quote:
          '之前只有 75 所学校，后来才放开所有中国大学。',
        url: 'https://zhuanlan.zhihu.com/p/614535113',
        takeaway: '“指定高校”名单在评论区就已经被更新过。',
      },
      {
        author: '知乎用户',
        date: '2023-03-24',
        quote:
          '必须旅行社才能办理。',
        url: 'https://zhuanlan.zhihu.com/p/614535113',
        takeaway: '旧流程与“能否 DIY”在评论区有争议；2026 年还要看电子签/领区。',
      },
      {
        author: '知乎用户',
        date: '2024-02-20',
        quote:
          '个人有现在能自己办理吗？还是只能旅行社代办？',
        url: 'https://zhuanlan.zhihu.com/p/614535113',
        takeaway: '评论区在追问新流程，但正文没有给出 2026 的答案。',
      },
    ],
    timeline: [
      {
        date: '2023-03-16',
        label: '正文',
        kind: 'old',
        text: '“在职证明原件 + 营业执照复印件 + 10 万存款冻结 3 个月。”',
      },
      {
        date: '2023-05-12',
        label: '评论区',
        kind: 'comment',
        text: '“之前只有 75 所学校，后来才放开所有中国大学。”',
      },
      {
        date: '2024-12-25',
        label: '政策',
        kind: 'new',
        text: '日本宣布面向中国公民新设 10 年多次旅游签，2025 春季实施。',
      },
      {
        date: '2026-06-16',
        label: '新文章',
        kind: 'new',
        text: '单次签材料简化，但在职证明是否免交仍看人群、领区和代办。',
      },
      {
        date: '2026-06-25',
        label: '新文章',
        kind: 'new',
        text: '五年签常见“流水 50 万起步”，在职证明能开尽量开。',
      },
      {
        date: '2026-07-01',
        label: '新文章',
        kind: 'new',
        text: '日本签证费上调：单次领馆费 715 元，多次 1430 元。',
      },
    ],
    searchTerms: ['日本', '签证', '日签', '旅游签', '领区', '在职证明'],
  },
]

export const verdictLabel: Record<Verdict, string> = {
  expired: '已失效',
  disputed: '存疑',
  valid: '仍有效',
}

export const verdictDescription: Record<Verdict, string> = {
  expired: '旧说法已经被新政策/新版本替代',
  disputed: '正文只对部分银行/领区/版本成立',
  valid: '核心仍成立，但有前提条件',
}
