# CHANGELOG

## 2026-12-31 首次建站

- 新增 `index.html`：由交付稿 `yin-si-yu-xiao-fei-guan.html` 落地，正文文案与主体称呼「05后女生」原样保留。
- 图片本地化：4 张内联 base64 插画拆为 `assets/hero-queue.jpg`、`assets/privacy-id.jpg`、`assets/consumption-card.jpg`、`assets/store-wide.jpg`，页面无外链图片、无 base64 大图。
- 字体本地化：去掉 Google Fonts 外链，改为 `assets/fonts/` 下 Noto Serif SC / Noto Sans SC 字符子集 woff2（6 个文件）+ `assets/fonts.css` 自托管。
- 补齐 SEO：description 160 字、canonical、`og:*`、`twitter:card`、`Article` JSON-LD、`./favicon.svg`、robots（指向 sitemap）、sitemap（仅本站两个公开页，lastmod 2026-12-31）。
- 新增 `about.html`：本站观点、为什么做、与双休购关系、联系方式（公开邮箱 `tensi2026@choco.la`）、许可；不写真实姓名与城市。
- 页面头部导航与页脚加入「关于本站」入口；页脚预留 `FLN-CARDS` 空槽，由根站 `sync-friendlinks.mjs` 写入 32+1 友链卡片（不手改）。
- 新增校验：`scripts/verify-site.mjs`（含故障注入）、`scripts/verify-friendlinks.mjs`、`scripts/verify-friend-cards.mjs`、`scripts/test-all.mjs`、`.githooks/pre-push`、`.github/workflows/verify.yml`。
