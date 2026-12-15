# 交付与后续操作

> **2026-12-15 更新**：推理层已从知乎直答切换到 **DeepSeek 官方 API**（默认 `deepseek-flash`，`response_format=json_object`）；知乎直答不再调用。知乎官方搜索 `zhihu_search` 仍是证据层。`.env` 需要 `ZHIHU_ACCESS_SECRET` + `DEEPSEEK_API_KEY`（已在本地配置，不提交）。

## 1. 现在可用的链接

- **主入口｜扩展安装页（GitHub Pages，稳定）**：https://vazabokihi43114-sudo.github.io/guide-freshness/extension/
- **扩展 zip（稳定）**：https://vazabokihi43114-sudo.github.io/guide-freshness/extension/guidefresh-extension.zip?v=0.4.0b
- **离线演示页（本地，断网可用）**：`docs/demo/offline-hk-answer-3526080477.html`
- **已提交项目页**：https://www.zhihu.com/hackathon/project/30307?activity_code=zhihu_hackathon_2026_p3
  - 项目页「产品链接」按钮已指向扩展安装页
- **网页完整报告（ngrok）**：https://espresso-monday-resize.ngrok-free.dev/
  - 首次打开如出现 ngrok 提示，点 **Visit Site**
- 备用 Demo（Cloudflare，当前也活着）：https://advertisements-kde-inspections-articles.trycloudflare.com/
- 公网产品说明 PDF：https://espresso-monday-resize.ngrok-free.dev/product-plan.pdf
- 本地 Demo：http://127.0.0.1:5175/
- 代码仓库（已公开）：https://github.com/vazabokihi43114-sudo/guide-freshness
- 产品说明 PDF 本地：`docs/攻略保鲜期-产品说明计划书.pdf`

> **主形态是知乎扩展**：在任意知乎答案/文章页右侧弹出分析面板，不跳网页。香港开户 / 日本签证两个精修场景内置证据包，**离线秒开**；其他页面走实验模式，才需要 ngrok + 官方 API。扩展的安装页/zip 放在 GitHub Pages，稳定可访问；Windows 登录自启任务 `GuideFreshDemo` 会拉起 `vite preview` + `ngrok http 5175`，只影响实验模式。网页只保留完整报告和证据引擎演示。

## 2. 当前状态

- [x] **项目页已发布**：https://www.zhihu.com/hackathon/project/30307?activity_code=zhihu_hackathon_2026_p3
- [x] **代码仓库已公开**：https://github.com/vazabokihi43114-sudo/guide-freshness
- [x] **提交状态**：作品已发布并锁定；扩展安装页 / zip / 离线演示页仍可更新
- [x] 两个场景：香港银行开户、日本签证
- [x] 官方搜索 API：`zhihu_search`，按赞同/最新实时样本 + 精选评论
- [x] DeepSeek 官方 API（默认 `deepseek-flash`），逐条 claim 复核（知乎直答已停用）
- [x] AI 复核与人工结论对照，标“AI 有异议”
- [x] 证据编号可回源；冲突标“存疑”
- [x] 2025-11 汇丰线上重开、2026-01 管理费等数据修正
- [x] 日本 10 年签、2026-07 费用上调、在职证明“存疑”修正
- [x] 10 页产品说明 PDF
- [x] 全场景实验模式：任意知乎页面 / 粘贴正文，AI 自动抽 claim，固定标「证据有限」
- [x] 知乎扩展 v0.2+：读取当前页面正文，调官方搜索 + DeepSeek
- [x] 技术架构、Demo 脚本、提交检查表、表单草稿
- [x] `npm run build` / `npm run lint` 通过
- [x] 无障碍扫描 0 violations
- [x] 提交提醒：12/07 08:30（北京时间）

## 3. 还需要你做的 4 件事

> 以下是提交前的历史记录，已完成的不再需要操作；决赛准备直接看第 6 节。

### 3.1 发布知乎「想法」帖（越早越好）

1. 打开 `docs/IDEA_POST.txt`，复制全文。
2. 知乎发「想法」，标题用：`知乎高赞攻略，可能已经过期了`。
3. 同步到「黑客松脑洞补给站」圈子。
4. 发布后复制链接，填到报名表/提交表的「参赛想法」。
5. 置顶评论：`你最想给哪篇攻略打补丁？我优先做成示例。`

### 3.2 提交作品（截止 12/07 10:00 北京时间）

提交入口：https://www.zhihu.com/hackathon?activity_code=zhihu_hackathon_2026_p3

必交：

- 可运行 Demo：`https://espresso-monday-resize.ngrok-free.dev/`
- 产品说明计划书：上传 `docs/攻略保鲜期-产品说明计划书.pdf`，或填公网 PDF 链接

选交加分：

- 代码仓库：`https://github.com/vazabokihi43114-sudo/guide-freshness`（当前私有；如需公开，见 3.4）
- 演示视频：2–3 分钟，脚本见 `docs/DEMO_SCRIPT.md`
- 知乎扩展：`https://espresso-monday-resize.ngrok-free.dev/guidefresh-extension.zip`

提交后：

- 会生成一个公开项目页（类似 `https://www.zhihu.com/hackathon/project/xxxxx`）。
- 项目页文案用 `docs/PROJECT_PAGE.md`，封面用 `docs/cover.png`（或公网 `/cover.png`）。
- 把项目页链接发到官方交流群、知乎「想法」帖，争取点赞/评论。
- 官方说：**提交截止前都可以修改链接/材料**；可以今晚先提交一版，之后再小修。

### 3.2.1 社区人气奖规则（来自官方群 12/05）

- 统计窗口：12.05–12.19。
- 评分：项目页**点赞/收藏 + 使用量 + 评论量**。
- 使用量 = 用户用「知乎账号」登录后使用作品的人数。
- OAuth 是可选的；我们的 MVP 没有接 OAuth，所以“使用量”这一项会弱一些，主要靠项目页点赞、评论和想法帖互动。
- 官方明确：**没有私密提交**；项目页默认公开可体验。这是正常流程，不是“提前公开发布违规”。
- 视频：PRD 里只能插横版；竖版视频可以先传到知乎，再放链接。建议直接录 16:9 横版。

### 3.2.2 同类项目与差异化

官方群里已有一个相近项目「知乎旧答案回访」：它做的是 Chrome/Edge 扩展，检查技术教程里的代码/版本是否还能跑，偏“代码教程检查器”。

我们的差异化要在项目页和路演里说清楚：

- 我们处理的是**政策、门槛、价格、材料清单**这类高风险、非代码的时效性问题；
- 评论区中后段的“亲测/失败/补充材料”是我们的一等证据；
- 我们输出的是“原文说 → 现在 → 怎么改”的补丁，不是只标“这段可能有问题”；
- 我们接入了知乎官方搜索 + 直答 API，做实时样本和 claim 复核；
- 我们明确承认“补丁也会过期”，并标出 AI 与人工的分歧。

### 3.2.3 全场景实验模式（证据有限）

- 任意知乎答案/文章页：装扩展后点「体检这篇攻略」，或直接在网页版粘贴正文。
- 后端用「当前页面正文 + 知乎官方搜索实时样本」让直答抽 3–5 条时效性断言，输出“旧说法 → 2026 实际 → 会怎么坑你 → 现在怎么做 + 检查清单”。
- 页面固定展示 **「实验模式 · 证据有限」**：只基于当前正文 + 官方搜索摘要，未经人工逐条核验，可能漏判/误判。
- 签证、银行、法律、医疗等高风险决策，页面明确要求以官方最新公告为准。
- 两个精修场景（香港/日本）仍保留，用于证明证据链能做到多深；实验模式负责覆盖长尾。

### 3.3 录 2–3 分钟 Demo 视频（选交，但建议）

按 `docs/DEMO_SCRIPT.md` 录。最短版本：

1. 问题：高赞不等于最新；
2. 香港场景：2024 高赞 → 2025-06 收紧 → 2025-11 线上重开 → 2026-01 管理费；
3. 评论区考古：中行要流水；
4. 官方 API：按赞同 vs 按最新；
5. 点「运行 AI 复核」，展示逐条结论和证据；
6. 日本场景：10 年签、费用上调、在职证明“存疑”；
7. 收尾：补丁也会过期。

### 3.4 代码仓库是否公开

当前是私有仓库。若要在提交表里给评委可访问的链接，建议在提交前改为公开：

```bash
gh repo edit vazabokihi43114-sudo/guide-freshness --visibility public --accept-visibility-change-consequences
```

仓库已忽略 `.env`，不会泄露 Access Secret。若不想公开，可在提交表里说明“私有仓库，可邀请评委”，但选交加分可能拿不到。

### 3.5 安装知乎扩展（可选，30 秒）

扩展已放在 `extension/`，公网下载：

https://espresso-monday-resize.ngrok-free.dev/guidefresh-extension.zip

安装：

1. 解压 zip。
2. 打开 `chrome://extensions`（Edge 用 `edge://extensions`）。
3. 打开右上角「开发者模式」。
4. 点「加载已解压的扩展程序」，选择解压后的文件夹。
5. 打开香港旧高赞回答页或日本签证旧攻略页，右下角会出现「体检这篇攻略」。

扩展会在所有知乎答案/文章页显示按钮；香港开户 / 日本签证两个精修场景直接读内置证据包，**离线秒开**；其他页面走实验模式，需要联网。换 Demo 域名后，改 `extension/content.js` 第一行 `APP_BASE`/`API_BASE`，在扩展管理页点「重新加载」。

> 当前临时部署：网页和 API 都走 ngrok 同一个域名。如果扩展报错/ngrok 掉线，直接用网页版的「粘贴知乎正文，跑实验模式」。正式部署时应换成稳定域名。

## 4. 稳定部署（可选）

Netlify 的 Google 登录被浏览器安全策略拦截，暂时不折腾。当前公网网页和扩展 API 都用 ngrok 稳定域名。

如果之后能正常登录 Netlify（建议用 GitHub 或邮箱，不要用 Google），再部署稳定域名；否则直接用 ngrok 链接提交也行。提交表里的链接在截止前可以修改。

## 4.1 开机自启（已配置）

已配置三种冗余，登录 Windows 后都会尝试启动 `scripts/start-demo.ps1`：

1. **计划任务**：`GuideFresh Demo`（AtLogOn，当前用户）；已实测可启动，状态 Running。
2. **启动文件夹**：`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\GuideFreshDemo.vbs`。
3. **注册表 Run 项**：`HKCU\Software\Microsoft\Windows\CurrentVersion\Run\GuideFreshDemo`。

脚本用 `Local\GuideFreshDemo` 互斥锁，保证只有一个循环在跑，不会重复启动多个 preview/ngrok。

脚本每 10 秒检查：

- 5175 端口有没有 `vite preview`；
- ngrok 4040 API 有没有 `ngrok http 5175`；
- 掉了就自动拉起。

不需要管理员权限。如果要取消自启：

```powershell
Unregister-ScheduledTask -TaskName 'GuideFresh Demo' -Confirm:$false
Remove-Item "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\GuideFreshDemo.vbs" -ErrorAction SilentlyContinue
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'GuideFreshDemo' -ErrorAction SilentlyContinue
```

> 这是“登录后自启”。如果重启后停在锁屏、没有登录 Windows，脚本不会启动；登录后会自动恢复。

## 5. 如果公网 Demo 掉了，怎么重启

```powershell
cd C:\Users\hp\tansuo\guide-freshness
npm run build
npm run preview -- --host 127.0.0.1 --port 5175
```

另开一个终端：

```powershell
ngrok http 5175
```

ngrok 通常会保持同一个域名 `https://espresso-monday-resize.ngrok-free.dev`。如果域名变了，更新项目页的作品链接/描述里的 Demo 与 PDF 链接，并改 `extension/content.js` 的 `APP_BASE`/`API_BASE`、`extension/manifest.json` 的 `host_permissions`，重新打包扩展。

也可以直接运行 `scripts/start-demo.ps1` 让 preview + ngrok 掉线后自动重启。

## 6. 决赛准备（12/19）

- **12/19 日程**：9:00 到深圳现场彩排；13:30 正式路演；路演后有老师反馈
- **12/16 12:00 前**：把 PPT + 逐字稿 + 本地可访问源码发给负责人田子怡
- 形式：5 分钟 Demo + 3 分钟评委问答
- 5 分钟讲稿：`docs/FINALS_PITCH.md`
- 逐字稿（提交版）：`docs/finals/决赛逐字稿.md` / `docs/finals/攻略保鲜期-决赛逐字稿.docx` / `.pdf`
- 3 分钟问答库：`docs/FINALS_QA.md`
- 决赛评分：AI 场景价值 40%、创新度 25%、完成度 25%、产品体验与设计感 10%（以群通知为准）
- PPT：`docs/finals/攻略保鲜期-决赛路演.pptx`（PDF 同目录）
- 离线演示页：`docs/demo/offline-hk-answer-3526080477.html`（双击即开，断网可用）
- 提交包：`docs/finals/决赛提交包/`（含 PPT、逐字稿、离线 HTML、扩展 zip）

决赛前检查：

- [ ] 演示浏览器装 **v0.4.0** 扩展，香港旧回答页点击后**立即**出「精修场景 · 人工核验」
- [ ] 离线演示页断网双击可开，点击按钮立即出结果
- [ ] 默认前 2 条 + 「展开剩余 1 条」正常
- [ ] 准备 2–3 分钟备用录屏；现场卡住直接切离线页或录屏
- [ ] 线上：提前测试腾讯会议屏幕共享/麦克风；线下：带充电器/转接头
- [ ] 演示前不要重启电脑；保持开机+登录
- [ ] 12/16 12:00 前发提交包给田子怡；12/19 9:00 到场彩排

## 7. 重要提醒

- Access Secret 只在 `.env` 和部署环境变量里；不要发到聊天/截图/仓库。
- 所有结论以官方最新公告为准；页面已加免责声明。
- 截止后不能修改替换项目文件/视频/计划书；建议今晚先提交一版，之后再小修。
- 提交提醒已设在 12/07 08:30（北京时间）。
