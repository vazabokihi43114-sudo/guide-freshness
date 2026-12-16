// 离线验证包（离线可用）
// 香港开户 / 日本签证两个场景由人工逐条核验，直接内置在扩展里；
// 点击「体检这篇攻略」时不再请求任何网络接口，现场演示零依赖。
(function () {
  const HK_URL = 'https://www.zhihu.com/question/296398067/answer/3526080477'
  const JP_URL = 'https://zhuanlan.zhihu.com/p/614535113'

  const hk = {
    id: 'hk-bank-curated',
    curated: true,
    title: '这篇 2024 高赞，已被 2025–2026 年的 3 次变化推翻',
    model: '离线验证包 · 2026-12',
    evidenceSummary: '9 条多源证据 · 含 3 条官方/监管来源',
    confidence: 0.92,
    summary:
      '它说的“容易、四件套、walk in”只对当时的某些银行成立。今天照着做，最容易卡在汇丰 One 的线上/线下路径、1 万港币管理费，以及中银/工银的材料。',
    sources: [
      {
        id: 's1',
        title: '2024 旧高赞原文（272 赞）',
        date: '2024-07-22',
        votes: 272,
        excerpt: '现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。',
        url: HK_URL,
      },
      {
        id: 's2',
        title: '作者 2024-12 评论区判断',
        date: '2024-12-16',
        votes: 8,
        excerpt: '没有收紧，抓紧办。',
        url: HK_URL,
      },
      {
        id: 's3',
        title: '2025-06 汇丰线下收紧',
        date: '2025-06-20',
        votes: null,
        excerpt:
          '汇丰香港停止为内地居民线下办理汇丰 ONE 账户，仅开放需维持 100 万港币理财总值的卓越理财账户。',
        url: 'https://zhuanlan.zhihu.com/p/1919421326759801036',
      },
      {
        id: 's4',
        title: '2025-11 汇丰官方：App 线上申请',
        date: '2025-11',
        votes: null,
        excerpt: '身处内地可通过 HSBC HK App 递交开户申请，90 天内赴港激活。',
        url: 'https://forms.hsbc.com.hk/content/dam/hsbc/hk/sc/docs/international/remoteeep-guidance.pdf',
      },
      {
        id: 's5',
        title: '2026-01 汇丰官方：One 管理费',
        date: '2026-01-01',
        votes: null,
        excerpt:
          '2026-01-01 起新开户的非香港身份证持有人，汇丰 One 需维持 1 万港币，否则每月 100 港币。',
        url: 'https://www.hsbc.com.hk/zh-hk/ways-to-bank/mobile-apps/banking/account-opening/',
      },
      {
        id: 's6',
        title: '2025-01 评论区：中行要流水',
        date: '2025-01-06',
        votes: null,
        excerpt: '上次去了，结果中行要流水证明（比如信用卡账单之类的）。',
        url: HK_URL,
      },
      {
        id: 's7',
        title: '2025-10 评论区：工银亚洲要证明',
        date: '2025-10-03',
        votes: null,
        excerpt: '工银亚洲和有些银行开不了，需要工作证明或学习证明或其他香港的居住证明。',
        url: 'https://www.zhihu.com/question/570423071/answer/1954243712226948693',
      },
      {
        id: 's8',
        title: '2026-05 金管局通函（投资账户）',
        date: '2026-05-22',
        votes: null,
        excerpt:
          '内地客户新开投资账户须书面声明资金来自内地以外合法来源；普通储蓄等非投资功能不在适用范围。',
        url: 'https://www.cnstock.com/commonDetail/721282',
      },
      {
        id: 's9',
        title: '中银香港：预约开立香港账户（官方）',
        date: '持续更新',
        votes: null,
        excerpt: '中银香港官网支持预约开立香港账户；到访分行前可通过官网或「中银香港微服务」预约，热门分行建议提前约。',
        url: 'https://transaction.bochk.com/whk/form/openAccount/input.action?lang=zh_CN',
      },
    ],
    diffs: [
      {
        severity: 'high',
        verdict: 'expired',
        oldQuote: '现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。',
        newQuote:
          '2025-06 汇丰线下停开内地居民 One；2025-11 App 恢复线上申请，90 天内赴港激活；2026-01 非港 ID 新户需维持 1 万港币，否则每月 100 港币。',
        change: '从“敞开怀抱”变成“按银行、账户、渠道、月份拆开”。',
        impact: '照着旧帖直接去网点，可能被拒，或只能开 100 万港币的卓越理财。',
        action: '先在 HSBC HK App 试线上申请 One；备 1 万港币余额；同时准备中银/众安备选。',
        evidence: ['s1', 's3', 's4', 's5'],
      },
      {
        severity: 'high',
        verdict: 'expired',
        oldQuote: '开户条件：身份证、港澳通行证、过关小票、手机开通漫游。',
        newQuote:
          '2025-01 评论区：中行要流水；2025-10 评论：工银亚洲要工作/学习/居住证明；汇丰 One 还可能看地址证明/NFC。',
        change: '“四件套”只对部分银行成立。',
        impact: '材料不齐，白跑一趟；到柜台才发现要流水/工作证明。',
        action: '按银行拆清单：近 6 个月流水、地址证明、工作/学习/居住证明、NFC 手机都带上。',
        evidence: ['s1', 's6', 's7'],
      },
      {
        severity: 'medium',
        verdict: 'disputed',
        oldQuote: '汇丰、中银香港可以 walk in 去开通，招商永隆、南洋商业、恒生需要预约。',
        newQuote: '2026 热门分行预约紧张；中银要公众号提前约；汇丰线下主要办卓越理财。',
        change: 'walk in 不是默认路径，预约/线上申请才是。',
        impact: '排队几小时仍可能办不了，行程被拖死。',
        action: '先线上申请或预约，再赴港；把 walk in 当 Plan B。',
        evidence: ['s1', 's2', 's9'],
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
  }

  const jp = {
    id: 'japan-visa-curated',
    curated: true,
    title: '这篇 2023 清单，和 2026 年的日本签证差在哪',
    model: '离线验证包 · 2026-12',
    evidenceSummary: '7 条多源证据 · 含 2 条官方来源',
    confidence: 0.88,
    summary:
      '它把“在职证明 + 10 万冻结”写成了统一答案；2026 年单次签对部分人群简化、10 年签已实施、费用也涨了。真正要确认的是：领区 + 签证类型 + 你的身份。',
    sources: [
      {
        id: 'j1',
        title: '2023 旧攻略（65 赞）',
        date: '2023-03-16',
        votes: 65,
        excerpt:
          '在职人员提供在职证明原件加盖公章和营业执照复印件……银行存款证明（十万元冻结三个月）。',
        url: JP_URL,
      },
      {
        id: 'j2',
        title: '2026 单次签简化解读',
        date: '2026-06-16',
        votes: null,
        excerpt: '65 岁以上、自由职业、学生等部分人群可免在职证明；上班族、部分领区仍可能要求。',
        url: 'https://zhuanlan.zhihu.com/p/2050262759431059368',
      },
      {
        id: 'j3',
        title: '2026 反向提醒：不要理解成全国取消',
        date: '2026-06-16',
        votes: null,
        excerpt: '“简化”不等于全国统一取消，指定代办和部分领区仍会收在职证明。',
        url: 'https://m.sohu.com/a/1037721647_122844790/',
      },
      {
        id: 'j4',
        title: '2026 财力证明变化',
        date: '2026-06-16',
        votes: null,
        excerpt: '单次签流水/存款二选一；五年/十年签门槛更高，常见流水 50 万。',
        url: 'https://zhuanlan.zhihu.com/p/2050252758071222796',
      },
      {
        id: 'j5',
        title: '2024-12 10 年多次签',
        date: '2024-12-25',
        votes: null,
        excerpt: '日本面向中国公民新设 10 年多次旅游签，2025 年春季起实施。',
        url: 'https://cn.inform.kz/news/ribenjiangmianzhongguode10nianduo-81d1fb/',
      },
      {
        id: 'j6',
        title: '2026-07-01 签证费（官方）',
        date: '2026-07-01',
        votes: null,
        excerpt: '单次 715 元，多次 1430 元（领馆费）。',
        url: 'https://www.shanghai.cn.emb-japan.go.jp/itpr_ja/11_000001_00633.html',
      },
      {
        id: 'j7',
        title: '日本驻华大使馆（官方）',
        date: '持续更新',
        votes: null,
        excerpt: '签证材料与费用以使领馆 / 指定代办最新公告为准。',
        url: 'https://www.cn.emb-japan.go.jp/',
      },
    ],
    diffs: [
      {
        severity: 'high',
        verdict: 'disputed',
        oldQuote: '在职人员提供在职证明原件加盖公章和营业执照复印件加盖公章。',
        newQuote:
          '2026 单次签对部分人群可免（65 岁以上/自由职业/学生等）；上班族、部分领区和代办仍可能要求；必须通过指定代办。',
        change: '从“人人都要”变成“看身份/领区/代办”。',
        impact: '要么多跑一趟开证明，要么被代办退回。',
        action: '先问领区和代办；上班族备盖章在职证明，自由职业备流水/存款/纳税。',
        evidence: ['j1', 'j2', 'j3', 'j7'],
      },
      {
        severity: 'high',
        verdict: 'disputed',
        oldQuote: '银行存款证明：十万元冻结三个月，单次尽可能提供，三年五年必备。',
        newQuote:
          '2026 单次签财力证明更灵活（流水/存款二选一）；五年/十年签门槛更高，五年常见流水 50 万。',
        change: '不是所有签证都冻结 10 万。',
        impact: '资金被冻结/准备错类型；五年签按单次标准准备会被拒。',
        action: '按签证类型准备：单次流水或存款；五年/十年备更高流水/纳税。',
        evidence: ['j1', 'j4', 'j7'],
      },
      {
        severity: 'medium',
        verdict: 'expired',
        oldQuote: '照这份 2023 材料清单准备即可。',
        newQuote:
          '2024-12 宣布、2025 春季起 10 年多次签；2026-07-01 签证费上调：单次 715 元，多次 1430 元（领馆费）。',
        change: '清单和费用都变了。',
        impact: '预算错/漏新要求。',
        action: '查最新领区清单；按 715/1430 元领馆费 + 代办服务费预估。',
        evidence: ['j5', 'j6', 'j7'],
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
  }

  const reports = { hk, jp }

  function detect(url) {
    if (!url) return null
    if (/3526080477|offline-hk/.test(url)) return hk
    if (/614535113|offline-jp/.test(url)) return jp
    return null
  }

  window.__GUIDEFRESH_SCENARIOS__ = { detect, reports }
})()
