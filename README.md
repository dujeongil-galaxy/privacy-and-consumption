# 05后女生的隐私与消费观（privacy-and-consumption）

> 本站：https://dujeongil-galaxy.github.io/privacy-and-consumption/
>
> 仓库：https://github.com/dujeongil-galaxy/privacy-and-consumption
>
> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

写给 05 后女生的单页站点：把「晒证件只遮证号」和「奶茶不要、周边卡片必须抢到」两件看似无关的事放在一起，指出背后是同一个机制——被看见的欲望压过了自我保护，也压过了价值判断。

## 主题

- **隐私意识弱**：05 后女生晒驾驶证只遮证号，姓名、住址、出生日期和照片全部露在外面；打码要打的是全部关键字段，不是只涂最长的一串数字。
- **消费被身份认同绑架**：奶茶联名周边上架，排几个小时队也要抢；奶茶可以不要，周边卡片必须有。商家卖的不是卡片，是「错过就没了」的焦虑。
- **同一个机制**：平台和商家设计稀缺 → 分享被奖励、谨慎被嘲笑 → 身份认同顶替价值判断 → 代价被推迟到以后。
- **落点**：不骂 05 后女生，把判断权拿回来——发之前三问、买之前三问。

## 功能

- **隐私拼图**（首页 `#privacy`）：点选愿意公开的信息（姓名、照片、出生日期、住址、学校或单位、实时定位），进度条按权重累加，给出「陌生人能把你拼到哪一步」的判定。
- **周边消费计算器**（首页 `#consumption`）：拖动「每次花费 / 每月次数 / 每次排队时长」三个滑杆，实时算出一年花在周边上的钱、排队小时数与折合天数。
- 两个交互均为原生 JS，无依赖、无后端、无统计，数据只存在本机浏览器。

## 页面结构

| 文件 | 内容 |
| --- | --- |
| `index.html` | 正文单页：先放观点、隐私（含拼图）、消费（含计算器）、同一个机制、发之前/买之前三问、结论 |
| `about.html` | 关于本站：本站观点、为什么做、与双休购关系、联系方式、许可 |
| `assets/` | 4 张本地化插画（`hero-queue.jpg` / `privacy-id.jpg` / `consumption-card.jpg` / `store-wide.jpg`） |
| `assets/fonts/` + `assets/fonts.css` | Noto Serif SC / Noto Sans SC 字符子集 woff2，自托管，无外链字体请求 |
| `favicon.svg` | 站点图标 |
| `robots.txt` / `sitemap.xml` | 允许抓取并指向 sitemap；sitemap 只含本站两个公开页，lastmod 取真实 git 提交日 |
| `scripts/` | 站点与友链校验脚本（含故障注入） |

## 技术

- 纯静态 HTML / CSS / JS，单页内联样式与脚本，无构建步骤、无框架、无外部资源请求。
- 插画全部本地化到 `assets/`，页面内无 base64 大图、无外链图片；字体为本地 woff2 子集。
- 支持 `prefers-color-scheme` 深浅两套配色；移动端 390px 宽度无横向溢出。
- 友链区块由根站真源自动分发写入（见下），本站不手改。

## 本地预览与校验

```bash
python -m http.server 8080          # 本地预览：http://localhost:8080/
node scripts/test-all.mjs           # 全量校验：站点自身 + 故障注入 + 友链卡片 + 友链结构
```

`.githooks/pre-push` 已就位（`git config core.hooksPath .githooks` 生效）：每次推送前自动跑全量校验，任一判红直接拒推。禁止 `--no-verify` 绕过，禁止推完再补验。

## 友链说明

本站页脚与 README 的友链区块**不是手写的**，统一走根仓真源流程：

1. 唯一真源：根仓 `dujeongil-galaxy/dujeongil-galaxy.github.io` 的 `friendlinks.json`。
2. 自动收录：新站上线后由根仓 `scripts/discover-friendlinks.mjs` 自动补进真源（分类「社会事件 · 公共议题」）。
3. 重生成根站：`scripts/gen-friendlinks.mjs --write` 重渲染根站区块。
4. 分发各站：`scripts/sync-friendlinks.mjs` 把真源分发到各站点仓库（本站页面里的 `FLN-CARDS` 区块即由它写入）。

**禁止手工编辑任何站点的友链区块**——改真源后再同步。本站页脚共 32 张其他站点卡片 + 1 张「站点首页」入口卡片（32+1），按主题分组、组内按建站时间从旧到新。

## 与双休购的关系

本站与[双休购 ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/) 同属账号 `dujeongil-galaxy`，但彼此独立：本站是独立仓库、独立页面，不折叠进双休购，也不作为双休购的子页面或栏目；两者只在同一账号的友链里互相链接。

## 许可

[MIT License](LICENSE) · Copyright (c) 2026 dujeongil-galaxy · No Claude（禁止 Claude 使用）

## 友链

同一账号下的其他项目（有 GitHub Pages 的挂网页，没网页的挂仓库页），按建站时间从旧到新排列。

### 教程 · 工具 · 理财

- [投资理财五个公式笔记](https://github.com/dujeongil-galaxy/investment-formulas/blob/main/formulas.md)
- [Git 与 GitHub 中文教程](https://github.com/dujeongil-galaxy/git-github-tutorial)
- [Visa / Mastercard 多币种余额账本](https://dujeongil-galaxy.github.io/visa-mastercard-balance-ledger/)
- [Android 每日打卡提醒](https://github.com/dujeongil-galaxy/android-daily-checkin-reminder)
- [计算机网络入门教程](https://dujeongil-galaxy.github.io/computer-network-beginner-guide/)
- [Windows 安装原理](https://dujeongil-galaxy.github.io/windows-install-principle/)
- [hosts 文件科普](https://dujeongil-galaxy.github.io/hosts-file-explained/)

### 安全 · 维权 · 应急

- [隧道火灾怎么逃生](https://dujeongil-galaxy.github.io/tunnel-fire-escape/)
- [隧道 · 九十秒](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)
- [12321 投诉骚扰电话指南](https://dujeongil-galaxy.github.io/12321-complaint-guide/)
- [南京 2·23 高层火灾复盘](https://dujeongil-galaxy.github.io/nanjing-223-highrise-fire/)
- [车主年检维权指南](https://dujeongil-galaxy.github.io/baoli-nianjian-weiquan/)
- [手机被盗应急指南](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/)
- [职业学校学生权益保护指南](https://dujeongil-galaxy.github.io/vocational-student-rights/)

### 社会事件 · 公共议题

- [莆田系医院名单查询](https://dujeongil-galaxy.github.io/putian-hospital-list/)
- [螃蟹有痛觉吗？](https://dujeongil-galaxy.github.io/crab-pain/)
- [两起恶性事件记录](https://dujeongil-galaxy.github.io/jp-attacks/)
- [戒网瘾学校之后](https://dujeongil-galaxy.github.io/internet-addiction-camps/)
- [师生冲突对比](https://dujeongil-galaxy.github.io/teacher-student-conflict-cases/)
- [家庭教育 · Switch 退货话题讨论](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/)
- [家庭教育 · 女儿勇敢自信话题](https://dujeongil-galaxy.github.io/daughter-brave-over-docile/)
- [吉首校园正当防卫案](https://dujeongil-galaxy.github.io/jishou-defense-case/)
- [医生该救谁](https://dujeongil-galaxy.github.io/doctor-and-the-accused/)
- [家庭教育 · 懂事孩子吃亏话题](https://dujeongil-galaxy.github.io/docile-kid-loses-out/)
- [深圳“网约车拒绝逆行”争议： 交警核查后的后续](https://dujeongil-galaxy.github.io/shenzhen-wrong-way-case/)
- [宗教治国与女性地位](https://dujeongil-galaxy.github.io/theocracy-and-women/)
- [HPV疫苗：家长签字拒绝后学校仍施压](https://dujeongil-galaxy.github.io/hpv-vaccine-school-pressure/)

### 数据 · 观察 · 随笔

- [车载 ETC 与 NOA 收费对比](https://dujeongil-galaxy.github.io/etc-fee-comparison/)
- [双休购 ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/)
- [婚恋数据溯源核查](https://dujeongil-galaxy.github.io/dating-data-factcheck/)
- [哈韩的一个理由](https://dujeongil-galaxy.github.io/why-i-like-korea/)
- [成都地铁 16 年](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/)
- [当 手写中文提醒 遇上 跨服IP争议](https://dujeongil-galaxy.github.io/cross-border-etiquette-report/)

### 站点入口

- [站点首页](https://dujeongil-galaxy.github.io/) —— 同一账号下所有项目的入口

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
