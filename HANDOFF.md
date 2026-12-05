# 交付与后续操作

## 1. 现在可用的链接

- 公网 Demo（临时隧道）：https://lets-amanda-gives-expires.trycloudflare.com/
- 公网产品说明 PDF：https://lets-amanda-gives-expires.trycloudflare.com/product-plan.pdf
- 本地 Demo：http://127.0.0.1:5175/
- 代码仓库（私有）：https://github.com/vazabokihi43114-sudo/guide-freshness
- 产品说明 PDF 本地：`docs/攻略保鲜期-产品说明计划书.pdf`

> 公网 Demo 是 Cloudflare 临时隧道，指向这台电脑上的 `vite preview`。电脑关机/重启/隧道进程退出后链接会失效。为了不让电脑睡眠，已把“插电时睡眠”设为“从不”；可用 `powercfg /change standby-timeout-ac 30` 改回。

## 2. 当前状态

- [x] 两个场景：香港银行开户、日本签证
- [x] 官方搜索 API：`zhihu_search`，按赞同/最新实时样本 + 精选评论
- [x] 官方直答 API：`zhida-fast-1p5`，逐条 claim 复核
- [x] AI 复核与人工结论对照，标“AI 有异议”
- [x] 证据编号可回源；冲突标“存疑”
- [x] 2025-11 汇丰线上重开、2026-01 管理费等数据修正
- [x] 日本 10 年签、2026-07 费用上调、在职证明“存疑”修正
- [x] 10 页产品说明 PDF
- [x] 技术架构、Demo 脚本、提交检查表、表单草稿
- [x] `npm run build` / `npm run lint` 通过
- [x] 无障碍扫描 0 violations
- [x] 提交提醒：12/07 08:30（北京时间）

## 3. 还需要你做的 4 件事

### 3.1 发布知乎「想法」帖（越早越好）

1. 打开 `docs/IDEA_POST.txt`，复制全文。
2. 知乎发「想法」，标题用：`知乎高赞攻略，可能已经过期了`。
3. 同步到「黑客松脑洞补给站」圈子。
4. 发布后复制链接，填到报名表/提交表的「参赛想法」。
5. 置顶评论：`你最想给哪篇攻略打补丁？我优先做成示例。`

### 3.2 提交作品（截止 12/07 10:00 北京时间）

提交入口：https://www.zhihu.com/hackathon?activity_code=zhihu_hackathon_2026_p3

必交：

- 可运行 Demo：`https://lets-amanda-gives-expires.trycloudflare.com/`
- 产品说明计划书：上传 `docs/攻略保鲜期-产品说明计划书.pdf`，或填公网 PDF 链接

选交加分：

- 代码仓库：`https://github.com/vazabokihi43114-sudo/guide-freshness`（当前私有；如需公开，见 3.4）
- 演示视频：2–3 分钟，脚本见 `docs/DEMO_SCRIPT.md`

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

## 4. Netlify 稳定部署（可选，但推荐）

Cloudflare 隧道是临时的；Netlify 部署后 URL 更稳定。需要你点一次授权：

1. 打开（如过期告诉我重新生成）：
   https://app.netlify.com/authorize?response_type=ticket&ticket=a8e746511f8b8058ba3bf59f3dc6ec41
2. 登录/注册 Netlify，点 **Authorize**。
3. 回复“授权好了”，我会创建站点、配置 `ZHIHU_ACCESS_SECRET`、部署并验证。

## 5. 如果公网 Demo 掉了，怎么重启

```powershell
cd C:\Users\hp\tansuo\guide-freshness
npm run build
npm run preview -- --host 127.0.0.1 --port 5175
```

另开一个终端：

```powershell
$exe = "$env:TEMP\cloudflared.exe"
if (-not (Test-Path $exe)) {
  Invoke-WebRequest -UseBasicParsing `
    "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" `
    -OutFile $exe
}
& $exe tunnel --url http://127.0.0.1:5175 --no-autoupdate
```

终端会打印一个新的 `https://*.trycloudflare.com` 链接。把提交表里的 Demo 链接更新成新地址。

## 6. 重要提醒

- Access Secret 只在 `.env` 和部署环境变量里；不要发到聊天/截图/仓库。
- 所有结论以官方最新公告为准；页面已加免责声明。
- 截止后不能修改替换项目文件/视频/计划书；建议今晚先提交一版，之后再小修。
- 提交提醒已设在 12/07 08:30（北京时间）。
