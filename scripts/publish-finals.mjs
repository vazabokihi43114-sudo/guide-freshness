// 把决赛材料同步到 GitHub Pages 的 docs/finals/，并生成在线材料页。
// 用法：node scripts/publish-finals.mjs
// 修改 PPT/逐字稿/离线页后运行它，再 git add/commit/push 即可更新线上版本。
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const finals = join(root, 'docs', 'finals')
const pkgDir = join(finals, '决赛提交包')
const demo = join(root, 'docs', 'demo')
const extZip = join(root, 'docs', 'extension', 'guidefresh-extension.zip')
const manifest = JSON.parse(readFileSync(join(root, 'extension', 'manifest.json'), 'utf8'))
const version = manifest.version

const deckPptx = join(finals, '攻略保鲜期-决赛路演.pptx')
const deckPdf = join(finals, '攻略保鲜期-决赛路演.pdf')
const scriptDocx = join(finals, '攻略保鲜期-决赛逐字稿.docx')
const scriptPdf = join(finals, '攻略保鲜期-决赛逐字稿.pdf')
const readme = join(finals, '决赛提交说明.md')
const pkgZip = join(finals, '攻略保鲜期-决赛提交包.zip')
const offlineHk = join(demo, 'offline-hk-answer-3526080477.html')
const offlineJp = join(demo, 'offline-jp-p-614535113.html')

const required = [deckPptx, deckPdf, scriptDocx, scriptPdf, readme, extZip, offlineHk, offlineJp]
const missing = required.filter((file) => !existsSync(file))
if (missing.length) {
  console.error('缺少文件：\n' + missing.join('\n'))
  process.exit(1)
}

// 1. 同步提交包目录
mkdirSync(pkgDir, { recursive: true })
for (const file of [deckPptx, deckPdf, scriptDocx, scriptPdf, readme]) {
  copyFileSync(file, join(pkgDir, basename(file)))
}
copyFileSync(offlineHk, join(pkgDir, 'offline-hk-answer-3526080477.html'))
copyFileSync(offlineJp, join(pkgDir, 'offline-jp-p-614535113.html'))
for (const name of readdirSync(pkgDir)) {
  if (/^guidefresh-extension-v.*\.zip$/.test(name)) rmSync(join(pkgDir, name), { force: true })
}
copyFileSync(extZip, join(pkgDir, `guidefresh-extension-v${version}.zip`))

// 2. 重打提交包 zip（Python zipfile，保证中文文件名 UTF-8）
const py = `import zipfile, os; src=${JSON.stringify(pkgDir)}; dst=${JSON.stringify(pkgZip)}; z=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED); [z.write(os.path.join(src,n), arcname=n) for n in os.listdir(src)]; z.close()`
execFileSync('python', ['-c', py], { stdio: 'inherit' })

// 3. 复制 ASCII 文件名，避免中文 URL 编码问题
const asciiCopies = [
  [deckPptx, 'gf-finals-deck.pptx'],
  [deckPdf, 'gf-finals-deck.pdf'],
  [scriptDocx, 'gf-finals-script.docx'],
  [scriptPdf, 'gf-finals-script.pdf'],
  [pkgZip, 'gf-finals-package.zip'],
  [offlineHk, 'gf-offline-hk.html'],
  [offlineJp, 'gf-offline-jp.html'],
  [extZip, `gf-extension-v${version}.zip`],
]
for (const [src, name] of asciiCopies) copyFileSync(src, join(finals, name))
for (const name of readdirSync(finals)) {
  if (/^(gf-extension|gf-extension-v).*\.zip$/.test(name) && name !== `gf-extension-v${version}.zip` && name !== 'gf-extension.zip') {
    rmSync(join(finals, name), { force: true })
  }
}
copyFileSync(extZip, join(finals, 'gf-extension.zip'))

// 4. 生成在线材料页
const updated = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Hong_Kong',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>决赛材料 · 攻略保鲜期</title>
<style>
  :root { --paper:#f3f0e8; --card:#fffdf8; --ink:#15181a; --soft:#343a3a; --muted:#625c51; --muted2:#756e62; --line:#ded6c7; --green:#176b55; --green-soft:#e1f1e9; --green-line:#a9d3c3; --amber:#855611; --amber-soft:#f8ecd7; --amber-line:#e6c994; --red:#b33a2b; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif; line-height:1.7; }
  a { color:var(--green); }
  .wrap { width:min(1040px, calc(100vw - 36px)); margin:0 auto; }
  header { border-bottom:1px solid var(--line); background:rgba(255,253,248,.86); }
  .nav { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:14px 0; }
  .brand { display:flex; align-items:center; gap:10px; font-family:Georgia,"Songti SC","SimSun",serif; font-size:19px; font-weight:700; text-decoration:none; color:var(--ink); }
  .mark { width:20px; height:20px; border-radius:6px; background:var(--ink); box-shadow:inset 0 -5px 0 rgba(255,253,248,.95); }
  .badge { border-radius:999px; padding:2px 8px; background:var(--green-soft); color:var(--green); font-family:"Cascadia Code",Consolas,monospace; font-size:11px; font-weight:700; }
  .nav-links { display:flex; gap:16px; flex-wrap:wrap; font-size:13px; }
  .nav-links a { color:var(--muted); text-decoration:none; }
  .nav-links a:hover { color:var(--green); }
  main { padding:38px 0 64px; }
  .eyebrow { margin:0 0 8px; color:var(--green); font-family:"Cascadia Code",Consolas,monospace; font-size:11px; font-weight:700; letter-spacing:.12em; }
  h1 { margin:0; font-family:Georgia,"Songti SC","SimSun",serif; font-size:34px; line-height:1.25; letter-spacing:-.02em; }
  .lede { max-width:760px; margin:12px 0 0; color:var(--muted); font-size:14px; }
  .notice { margin:18px 0 0; padding:10px 14px; border:1px solid var(--amber-line); border-radius:10px; background:var(--amber-soft); color:var(--amber); font-size:12.5px; }
  h2 { margin:34px 0 12px; font-family:Georgia,"Songti SC","SimSun",serif; font-size:21px; }
  .grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; }
  .card { border:1px solid var(--line); border-radius:14px; background:var(--card); padding:18px 18px 16px; }
  .card h3 { margin:0 0 4px; font-size:16px; }
  .card p { margin:0 0 14px; color:var(--muted); font-size:12.5px; }
  .actions { display:flex; flex-wrap:wrap; gap:8px; }
  .btn { display:inline-flex; align-items:center; justify-content:center; border:1px solid var(--green-line); border-radius:999px; padding:8px 13px; background:var(--green-soft); color:var(--green); font-size:12.5px; font-weight:700; text-decoration:none; }
  .btn.primary { border-color:var(--green); background:var(--green); color:#fffdf8; }
  .btn.ghost { border-color:var(--line); background:transparent; color:var(--soft); font-weight:400; }
  .offline { border-color:var(--green-line); background:var(--green-soft); }
  .offline p { color:var(--green); }
  .steps { margin:0; padding-left:20px; color:var(--soft); font-size:13px; }
  .steps li { margin:5px 0; }
  code { font-family:"Cascadia Code",Consolas,monospace; font-size:.94em; background:rgba(21,24,26,.06); padding:1px 5px; border-radius:4px; }
  footer { border-top:1px solid var(--line); padding:20px 0 30px; color:var(--muted2); font-size:12px; }
  @media (max-width:760px) { .grid { grid-template-columns:1fr; } h1 { font-size:27px; } .nav { align-items:flex-start; flex-direction:column; } }
</style>
</head>
<body>
<header>
  <div class="wrap nav">
    <a class="brand" href="../extension/"><span class="mark"></span>攻略保鲜期 <span class="badge">决赛材料 · v${version}</span></a>
    <nav class="nav-links">
      <a href="../extension/">扩展安装页</a>
      <a href="https://www.zhihu.com/hackathon/project/30307?activity_code=zhihu_hackathon_2026_p3" target="_blank" rel="noreferrer">项目页</a>
      <a href="https://github.com/vazabokihi43114-sudo/guide-freshness" target="_blank" rel="noreferrer">GitHub</a>
    </nav>
  </div>
</header>
<main class="wrap">
  <p class="eyebrow">FINALS / 2026-12-19 SHENZHEN</p>
  <h1>决赛材料在线版</h1>
  <p class="lede">本地优先，在线备份。现场主用本地离线文件；如果现场网络正常，可以直接用这里的 PDF 预览 / 离线演示页。扩展 v${version}；推理层 DeepSeek 官方 API，证据层知乎官方搜索 <code>zhihu_search</code>。</p>
  <p class="notice">最后更新：${updated}。PPTX 和 DOCX 是可编辑文件；PDF 是在线预览/放映版。离线演示页是单文件 HTML，打开后不依赖网络。</p>
  <p class="notice">大陆访问：如果 GitHub Pages 打开慢，请直接打开 <a href="https://acnpza9pe1dr.feishu.cn/drive/folder/GZlLfcMlClVByUdsKP5cplCBnlb?from=from_copylink" target="_blank" rel="noreferrer">飞书材料夹</a>（决赛提交包）。</p>

  <h2>路演材料</h2>
  <div class="grid">
    <article class="card">
      <h3>决赛路演 PPT</h3>
      <p>5 页，16:9。在线看用 PDF；需要修改用 PPTX。</p>
      <div class="actions">
        <a class="btn primary" href="gf-finals-deck.pdf" target="_blank" rel="noreferrer">在线预览 PDF</a>
        <a class="btn" href="gf-finals-deck.pptx" download>下载 PPTX</a>
        <a class="btn ghost" href="gf-finals-deck.pdf" download>下载 PDF</a>
      </div>
    </article>
    <article class="card">
      <h3>5 分钟逐字稿</h3>
      <p>约 4–4.5 分钟正文 + 点击停顿。在线看用 PDF；需要改词用 DOCX。</p>
      <div class="actions">
        <a class="btn primary" href="gf-finals-script.pdf" target="_blank" rel="noreferrer">在线预览 PDF</a>
        <a class="btn" href="gf-finals-script.docx" download>下载 DOCX</a>
        <a class="btn ghost" href="gf-finals-script.pdf" download>下载 PDF</a>
      </div>
    </article>
  </div>

  <h2>演示与源码</h2>
  <div class="grid">
    <article class="card offline">
      <h3>离线演示页</h3>
      <p>单文件 HTML；断网也能点。香港页是决赛主演示，日本页是备选。</p>
      <div class="actions">
        <a class="btn primary" href="gf-offline-hk.html" target="_blank" rel="noreferrer">打开香港演示</a>
        <a class="btn" href="gf-offline-jp.html" target="_blank" rel="noreferrer">打开日本演示</a>
      </div>
    </article>
    <article class="card">
      <h3>扩展源码与完整提交包</h3>
      <p>扩展 v${version}（Chrome / Edge 开发者模式加载）；完整包包含以上全部文件与提交说明。</p>
      <div class="actions">
        <a class="btn primary" href="gf-finals-package.zip" download>下载完整提交包</a>
        <a class="btn" href="gf-extension-v${version}.zip" download>下载扩展 v${version}</a>
        <a class="btn ghost" href="gf-extension.zip" download>扩展 zip（别名）</a>
      </div>
    </article>
  </div>

  <h2>现场使用</h2>
  <ol class="steps">
    <li>首选本地文件：<code>offline-hk-answer-3526080477.html</code> + 本地 PPT/PDF；不依赖网络。</li>
    <li>网络正常时：打开本页 →「香港演示」或「在线预览 PDF」。演示前先点一次「体检这篇攻略」确认面板出现。</li>
    <li>扩展安装后确认 <code>chrome://extensions</code> 版本为 <code>${version}</code>，面板顶部显示 <code>v${version}</code>。</li>
  </ol>

  <h2>这几天怎么更新线上版</h2>
  <ol class="steps">
    <li>修改本地 <code>docs/finals/攻略保鲜期-决赛路演.pptx</code> 或逐字稿等文件。</li>
    <li>导出新的 PDF（PPT 改完后需要重新导出 PDF；可以让我帮你导出）。</li>
    <li>在仓库根目录运行 <code>node scripts/publish-finals.mjs</code>，再 <code>git add -A &amp;&amp; git commit -m "update finals" &amp;&amp; git push</code>。</li>
    <li>等 GitHub Pages 构建完成（约 40 秒），刷新本页即可。</li>
  </ol>
</main>
<footer>
  <div class="wrap">攻略保鲜期 · GuideFresh · 知乎黑客松 S3 决赛 · 北风吹队 · 冯晋毅</div>
</footer>
</body>
</html>
`

writeFileSync(join(finals, 'index.html'), html, 'utf8')
console.log('published finals materials to', finals)
console.log('online page:', 'docs/finals/index.html')
console.log('version:', version, '| updated:', updated)
