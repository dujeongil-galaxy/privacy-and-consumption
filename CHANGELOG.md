# CHANGELOG

## 2026-12-31 友链剔除「致 你 / workbuddy-to-you-2026」

- 站长明确该站不参与友链。根仓真源 `friendlinks.json` 由 `6d5d81c` 移除 `workbuddy-to-you-2026` 条目并写入 `autoDiscover.exclude`，`c09658a` 记账；根站 `friendlinks-sync` 工作流 success。
- 本仓 `c049387`（`chore(friendlinks): 友链区块同步根站真源（4 组分类 + 站点入口）`，自动生成未手改）把 `index.html`、`about.html` 页脚与 README 的友链区块同步为 **33 张卡片 = 32 张其他站点卡片 + 1 张「站点首页」入口（32+1）**，与 README 友链说明口径一致。
- 校验：`node scripts/test-all.mjs` 全绿（站点 19 项 + 18 项故障注入 + 友链区块 / 卡片校验）。

## 2026-12-31 首次建站

- `0ecdde0` 初始化仓库：由交付稿 `yin-si-yu-xiao-fei-guan.html` 落地 `index.html`，正文文案与主体称呼「05后女生」原样保留；插画 4 张由内联 base64 拆为 `assets/hero-queue.jpg`、`assets/privacy-id.jpg`、`assets/consumption-card.jpg`、`assets/store-wide.jpg`，页面无外链图片、无 base64 大图。
- `0ecdde0` 字体本地化：去掉 Google Fonts 外链，改为 `assets/fonts/` 下 Noto Serif SC / Noto Sans SC 字符子集 woff2（6 个文件）+ `assets/fonts.css` 自托管。
- `0ecdde0` 补齐 SEO：description 160 字、canonical、`og:*`、`twitter:card`、`Article` JSON-LD、`./favicon.svg`、robots（指向 sitemap）、sitemap（仅本站两个公开页，lastmod 2026-12-31）。
- `0ecdde0` 新增 `about.html`：本站观点、为什么做、与双休购关系、联系方式（公开邮箱 `tensi2026@choco.la`）、许可；不写真实姓名与城市。导航与页脚加「关于本站」入口；页脚预留 `FLN-CARDS` 空槽，由根站 `sync-friendlinks.mjs` 写入友链卡片（不手改）。
- `ed9b296` `fix(seo): og:title 改为站点名「05后女生的隐私与消费观」`，便于根站自动收录时取到干净站名。
- `8f86156` 根站真源分发提交（`chore(friendlinks): 友链区块同步根站真源（4 组分类 + 站点入口）`）：向 `index.html`、`about.html` 页脚与 README 写入 34 张卡片（含建站时 32 个既有站点、同日自动收录的 1 个新站、1 张站点入口卡），同步提交不刷新根站真源里的更新日期。
- 新增校验：`scripts/verify-site.mjs`（19 项 + 18 项故障注入）、`scripts/verify-friendlinks.mjs`、`scripts/verify-friend-cards.mjs`、`scripts/test-all.mjs`、`.githooks/pre-push`、`.github/workflows/verify.yml`。
- `aa24e0f` 接入 GitHub Actions 全量校验（verify 工作流 success）与 LF 行尾约定 `.gitattributes`；本地 `core.hooksPath=.githooks` 生效，推送经 pre-push 全量校验放行（未用 `--no-verify`）。

## 2026-12-31 根站真源收录

- 新站上线后由根仓 `scripts/discover-friendlinks.mjs --write` 自动补进 `friendlinks.json`（分类「社会事件 · 公共议题」，不默认 `fl-cat-data`）：`firstCommitUtc 2026-12-31T15:12:48Z`、`lastCommitUtc 2026-12-31T15:14:29Z`、`lastCommitSha ed9b296`。
- 根仓 `gen-friendlinks.mjs --write` 重渲染根站区块，`verify.cjs` 全绿；根仓提交 `4776b88` 推送后 `friendlinks-sync` 工作流完成分发。
