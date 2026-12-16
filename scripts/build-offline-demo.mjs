// 生成离线演示页：把知乎页面快照 + 扩展 CSS/JS 内联成单文件 HTML。
// 用法：node scripts/build-offline-demo.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(resolve(root, 'extension/content.css'), 'utf8')
const scenariosJs = readFileSync(resolve(root, 'extension/scenarios.js'), 'utf8')
const contentJs = readFileSync(resolve(root, 'extension/content.js'), 'utf8')

const pageCss = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; overflow-x: hidden; }
body {
  background: #f6f6f6;
  color: #121212;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif;
  line-height: 1.75;
}
.of-banner {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  padding: 7px 14px;
  background: #15181a;
  color: #fffdf8;
  font-size: 12px;
  letter-spacing: 0.02em;
}
.of-banner b { color: #9fe3c8; font-weight: 700; }
.of-nav {
  display: flex;
  align-items: center;
  gap: 22px;
  height: 52px;
  padding: 0 26px;
  background: #fff;
  border-bottom: 1px solid #ebebeb;
}
.of-logo {
  color: #0066ff;
  font-family: Georgia, "Songti SC", serif;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.04em;
}
.of-search {
  flex: 0 1 420px;
  min-width: 0;
  padding: 7px 14px;
  border: 1px solid #ebebeb;
  border-radius: 999px;
  background: #f6f6f6;
  color: #999;
  font-size: 13px;
}
.of-nav-right { margin-left: auto; color: #8590a6; font-size: 13px; }
.of-demo-tag { color: #b8b8b8; font-size: 11px; white-space: nowrap; }
.of-stage {
  padding-right: 0;
  transition: padding-right 240ms ease;
}
html.gf-panel-open .of-stage {
  padding-right: 560px;
}
.of-main {
  width: min(760px, 100%);
  margin: 24px auto 80px;
  padding: 0 28px;
}
.of-card {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(18, 18, 18, 0.06);
  padding: 26px 30px;
  margin-bottom: 14px;
}
.of-question h1 {
  margin: 0 0 10px;
  font-family: Georgia, "Songti SC", "SimSun", serif;
  font-size: 25px;
  line-height: 1.4;
  letter-spacing: -0.01em;
}
.of-question p { margin: 0; color: #646464; font-size: 14px; }
.of-author {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.of-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, #176b55, #9fe3c8);
}
.of-author strong { display: block; font-size: 14px; }
.of-author span { display: block; color: #8590a6; font-size: 12px; }
.Post-RichText { font-size: 15px; color: #1a1a1a; }
.Post-RichText p { margin: 0 0 14px; }
.Post-RichText blockquote {
  margin: 0 0 14px;
  padding: 10px 14px;
  border-left: 3px solid #d3d3d3;
  background: #fafafa;
  color: #444;
}
.of-actions {
  display: flex;
  gap: 18px;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid #f0f0f0;
  color: #8590a6;
  font-size: 13px;
}
.of-comments h3 { margin: 0 0 16px; font-size: 16px; }
.of-comment { padding: 12px 0; border-top: 1px solid #f2f2f2; }
.of-comment:first-of-type { border-top: 0; }
.of-comment-head { display: flex; gap: 8px; align-items: baseline; margin-bottom: 4px; }
.of-comment-head strong { font-size: 13px; }
.of-comment-head span { color: #8590a6; font-size: 11px; }
.of-comment p { margin: 0; color: #333; font-size: 14px; }
.of-comment-note { margin: 14px 0 0; color: #999; font-size: 11px; }
.of-footnote {
  margin-top: 18px;
  color: #999;
  font-size: 11px;
  text-align: center;
}
/* 离线演示不需要跳完整报告 */
#guidefresh-panel .gf-full { display: none; }
@media (max-width: 1280px) {
  .of-nav-right { display: none; }
}
@media (max-width: 1024px) {
  .of-main { padding: 0 20px; }
}
@media (max-width: 860px) {
  html.gf-panel-open .of-stage { padding-right: 0; }
  .of-main { width: min(760px, calc(100vw - 24px)); margin: 22px auto 80px; padding: 0; }
  .of-card { padding: 20px 18px; }
}
`

const hkBody = `
<p>现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。</p>
<p>我 2024 年 6 月去香港办卡，提前做了不少功课。把当时的经验整理一下，给后面的人参考。</p>
<p><strong>一、开户条件</strong></p>
<p>身份证、港澳通行证、过关小票、手机开通漫游。就这四样，大部分银行都能办。</p>
<p><strong>二、选哪家银行</strong></p>
<p>建议一定要开汇丰、中银香港两个银行。汇丰、中银香港可以 walk in 去开通，招商永隆、南洋商业、恒生需要预约。</p>
<p><strong>三、虚拟银行</strong></p>
<p>虚拟银行只需在 APP 上开通，限制条件是需在香港，每个 10 分钟搞定。众安、理慧这些都可以试试。</p>
<p><strong>四、当天流程</strong></p>
<p>早点去分行排队，带齐材料，现场取号。柜员会问开户用途，如实说储蓄/投资即可。开完户当场拿卡和密码纸，存 1000 港币激活。</p>
`

const hkComments = `
<div class="of-comment">
  <div class="of-comment-head"><strong>匿名用户 A</strong><span>2024-06-25 · 赞同 12</span></div>
  <p>2024.06.24 香港开卡亲测。我的预约时间没到，现场排队取号办的，排了 15 分钟左右……30 分钟就办完了。存了 1000hkd，当场下卡和密码纸。</p>
</div>
<div class="of-comment">
  <div class="of-comment-head"><strong>匿名答主（作者）</strong><span>2024-12-16 · 赞同 8</span></div>
  <p>没有收紧，抓紧办。开户时顺便开通银行的股票户，回来后开不了。</p>
</div>
<div class="of-comment">
  <div class="of-comment-head"><strong>匿名用户 B</strong><span>2025-01-06</span></div>
  <p>上次去了，结果中行要流水证明（比如信用卡账单之类的）。</p>
</div>
<div class="of-comment">
  <div class="of-comment-head"><strong>匿名答主（作者）</strong><span>2025-01-14</span></div>
  <p>换个分行。汇丰去看看，虚拟银行线上申请。另外中银和汇丰也可以线上办，当然申请时人也要在香港才行。</p>
</div>
<div class="of-comment">
  <div class="of-comment-head"><strong>匿名用户 C</strong><span>2025-10-03 · 同问题其他回答评论区</span></div>
  <p>刚从香港返回深圳，汇丰 one 和答主说的一致，还是容易开的。像工银亚洲和有些银行开不了，卡得很严，需要工作证明或学习证明或其他香港的居住证明才能开。</p>
</div>
<p class="of-comment-note">仅展示与右侧证据相关的评论摘录；外部政策来源见右侧证据卡片。</p>
`

const jpBody = `
<p>2023 年最新日本旅游签证办理办法，给准备去日本的朋友参考。以下以单次旅游签为主，三年/五年多次签要求更高。</p>
<p><strong>一、基础材料</strong></p>
<p>护照原件、签证申请表、白底照片、身份证复印件、户口本复印件。</p>
<p><strong>二、在职人员</strong></p>
<p>在职人员提供在职证明原件加盖公章和营业执照复印件加盖公章。退休人员提供退休证，学生提供在读证明。</p>
<p><strong>三、财力证明</strong></p>
<p>银行存款证明：十万元冻结三个月，单次尽可能提供，三年五年必备。另外提供六个月工资卡流水单。</p>
<p><strong>四、单次签条件</strong></p>
<p>年薪 10 万 / 国际信用卡金卡 / 指定 1243 所高校 / 月薪 4000–6000，满足其一即可。</p>
<p><strong>五、办理方式</strong></p>
<p>日本签证不接受个人直接送签，必须通过指定代办。不同领区材料会有差异，以代办最新清单为准。</p>
`

const jpComments = `
<div class="of-comment">
  <div class="of-comment-head"><strong>评论区（演示快照）</strong><span>2023–2026</span></div>
  <p>本页为离线演示快照，评论区从略。真实页面的评论会作为“新信号”进入证据链。</p>
</div>
`

function page({ title, heading, author, meta, likes, commentsCount, body, comments }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${pageCss}</style>
<style>${css}</style>
</head>
<body>
<header class="of-nav">
  <div class="of-logo">知乎</div>
  <div class="of-search">搜索你感兴趣的问题</div>
  <span class="of-demo-tag">演示快照</span>
  <div class="of-nav-right">首页 · 会员 · 消息 · 创作中心</div>
</header>
<div class="of-stage">
<main class="of-main">
  <section class="of-card of-question">
    <h1>${heading}</h1>
    <p>${meta} · 演示用页面快照</p>
  </section>
  <article class="of-card">
    <div class="of-author">
      <div class="of-avatar"></div>
      <div><strong>${author}</strong><span>${meta}</span></div>
    </div>
    <div class="Post-RichText">
      ${body}
    </div>
    <div class="of-actions"><span>▲ 赞同 ${likes}</span><span>💬 评论 ${commentsCount}</span><span>分享</span><span>收藏</span></div>
  </article>
  <section class="of-card of-comments">
    <h3>评论</h3>
    ${comments}
  </section>
  <p class="of-footnote">离线演示页 · 由 scripts/build-offline-demo.mjs 生成，内容来自项目证据包</p>
</main>
</div>
<script>${scenariosJs}</script>
<script>${contentJs}</script>
</body>
</html>
`
}

const outDir = resolve(root, 'docs/demo')
mkdirSync(outDir, { recursive: true })

const pages = [
  {
    file: resolve(outDir, 'offline-hk-answer-3526080477.html'),
    title: '香港银行开户攻略：目前什么银行开户比较方便？ - 知乎（离线演示）',
    heading: '香港银行开户攻略：目前什么银行开户比较方便？',
    author: '匿名答主',
    meta: '272 赞同 · 81 评论 · 2024-07-22',
    likes: 272,
    commentsCount: 81,
    body: hkBody,
    comments: hkComments,
  },
  {
    file: resolve(outDir, 'offline-jp-p-614535113.html'),
    title: '2023年最新日本旅游签证办理办法 - 知乎（离线演示）',
    heading: '2023年最新日本旅游签证办理办法',
    author: '中日网日本留学网',
    meta: '65 赞同 · 18 评论 · 2023-03-16',
    likes: 65,
    commentsCount: 18,
    body: jpBody,
    comments: jpComments,
  },
]

for (const item of pages) {
  writeFileSync(item.file, page(item), 'utf8')
  console.log('wrote', item.file)
}
