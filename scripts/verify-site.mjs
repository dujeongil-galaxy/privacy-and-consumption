#!/usr/bin/env node
/* 站点自身校验（05后女生的隐私与消费观）。
 *
 * 校验口径：
 *   1) 站点标配文件齐全（index/about/README/LICENSE/robots/sitemap/favicon/.nojekyll/assets）
 *   2) SEO 元数据：lang、title、description（150~160 字）、canonical、og:*、JSON-LD
 *   3) 文案锁：交付稿正文与原主体称呼「05后女生」逐字未改（去标签去空白后比对）
 *   4) 资源纪律：插画全部本地化且文件存在、无外链图片/脚本/样式/字体、无 base64 大图
 *   5) 交互：隐私拼图（6 个 chip + 进度条 + 判定）与消费计算器（3 个滑杆 + 年花费输出）都在
 *   6) 友链区块：FLN-CARDS 标记、卡片结构（≥33 张 = 32 站点 + 1 站点入口）、源码按钮指向本仓库
 *   7) robots / sitemap 与实际站点地址一致，sitemap 只含本站两个公开页，lastmod 合法且不晚于今天
 *   8) 许可：MIT + No Claude；README 覆盖主题 / 功能 / 技术 / 友链 / 与双休购关系
 *   9) about.html：观点、为什么做、与双休购关系、公开邮箱（不写真实姓名城市）
 *
 * 用法：
 *   node scripts/verify-site.mjs              # 常规校验
 *   node scripts/verify-site.mjs --selftest   # 故障注入：确认每条规则都能判红
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.basename(ROOT);
const SITE = `https://dujeongil-galaxy.github.io/${REPO}/`;
const ABOUT = SITE + 'about.html';
const GH = `https://github.com/dujeongil-galaxy/${REPO}`;
const TITLE = '05后女生的隐私与消费观｜被看见，比被保护更重要？';
const EMAIL = 'tensi2026@choco.la';

const results = [];
function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, ok: true, detail: detail || '' });
  } catch (err) {
    results.push({ name, ok: false, detail: err.message });
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
}
function squeeze(s) {
  return s.replace(/\s+/g, '');
}

/* 交付稿正文关键句 + 主体称呼：任一条被改动即判红 */
const TEXT_LOCKS = [
  '本站的观点先放在前面',
  '这一页写给05后女生',
  '只遮住证号，姓名、住址、出生日期和照片全部露在外面',
  '奶茶可以不要，周边卡片必须拿到',
  '被看见的欲望，压过了自我保护，也压过了价值判断',
  '隐私：只遮证号，等于没遮',
  '打码要打的是全部关键字段',
  '消费：奶茶不要，卡片必须有',
  '商家卖的从来不是卡片，商家卖的是“错过就没了”的焦虑',
  '现场二：自己赚钱，照样全套',
  '自己赚的钱，花的速度一点不慢',
  '同一个机制：为被看见付费',
  '把判断权拿回来',
  '发之前三问，买之前三问',
  '这一次，我到底在为什么付费',
  '本页配图均为成年女性插画形象',
];

const ABOUT_LOCKS = [
  '本站的观点',
  '为什么做这一页',
  '和双休购是什么关系',
  '不折叠进双休购',
  EMAIL,
  '禁止 Claude 使用',
  'MIT',
];

function runChecks(html, aboutHtml, opts = {}) {
  const htmlSrc = html;
  const aboutSrc = aboutHtml;
  const text = squeeze(stripTags(htmlSrc));
  const aboutText = squeeze(stripTags(aboutSrc));
  const robots = opts.robots ?? read('robots.txt');
  const sitemap = opts.sitemap ?? read('sitemap.xml');

  check('站点标配文件齐全', () => {
    const need = [
      'index.html', 'about.html', 'README.md', 'LICENSE', 'robots.txt', 'sitemap.xml', 'favicon.svg', '.nojekyll',
      'assets/fonts.css',
      'assets/hero-queue.jpg', 'assets/privacy-id.jpg', 'assets/consumption-card.jpg', 'assets/store-wide.jpg',
      'assets/fonts/noto-sans-sc-400.woff2', 'assets/fonts/noto-serif-sc-900.woff2',
    ];
    const miss = need.filter((f) => !fs.existsSync(path.join(ROOT, f)));
    assert(miss.length === 0, `缺少：${miss.join(', ')}`);
    return `${need.length} 项齐全`;
  });

  check('页面语言声明', () => {
    const m = htmlSrc.match(/<html[^>]*\blang="([^"]+)"/i);
    assert(m, '缺少 <html lang>');
    assert(m[1].toLowerCase() === 'zh-cn', `lang 应为 zh-CN，实际 ${m[1]}`);
    return 'zh-CN';
  });

  check('页面标题', () => {
    const m = htmlSrc.match(/<title>([\s\S]*?)<\/title>/i);
    assert(m, '缺少 <title>');
    assert(m[1].trim() === TITLE, `标题与交付稿不一致：${m[1].trim()}`);
    return `${TITLE.length} 字`;
  });

  check('meta description（150~160 字）', () => {
    for (const [label, src] of [['index', htmlSrc], ['about', aboutSrc]]) {
      const m = src.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
      assert(m, `${label} 缺少 meta description`);
      const len = [...m[1]].length;
      assert(len >= 150 && len <= 160, `${label} description 长度 ${len}，要求 150~160`);
    }
    const m = htmlSrc.match(/<meta\s+name="description"\s+content="([^"]*)"/i)[1];
    assert(m.includes('05后女生'), 'description 未命中主体称呼「05后女生」');
    assert(m.includes('隐私') && m.includes('消费'), 'description 未覆盖隐私与消费两个主题');
    return `${[...m].length} 字（about 同口径）`;
  });

  check('canonical（首页 + 关于页）', () => {
    const m = htmlSrc.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    assert(m, 'index 缺少 canonical');
    assert(m[1] === SITE, `index canonical 应为 ${SITE}，实际 ${m[1]}`);
    const a = aboutSrc.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    assert(a, 'about 缺少 canonical');
    assert(a[1] === ABOUT, `about canonical 应为 ${ABOUT}，实际 ${a[1]}`);
    return SITE + ' + about.html';
  });

  check('Open Graph / Twitter 卡片', () => {
    for (const prop of ['og:type', 'og:title', 'og:description', 'og:url', 'og:image']) {
      const re = new RegExp(`<meta\\s+property="${prop}"\\s+content="([^"]*)"`, 'i');
      assert(re.test(htmlSrc), `index 缺少 ${prop}`);
      assert(re.test(aboutSrc), `about 缺少 ${prop}`);
    }
    const url = htmlSrc.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i)[1];
    assert(url === SITE, `og:url 应为 ${SITE}，实际 ${url}`);
    const img = htmlSrc.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i)[1];
    assert(img.startsWith(SITE + 'assets/'), `og:image 应指向本站本地插画，实际 ${img}`);
    assert(/<meta\s+name="twitter:card"/i.test(htmlSrc), '缺少 twitter:card');
    return 'og 5 项 + twitter:card（index + about）';
  });

  check('结构化数据 JSON-LD', () => {
    const m = htmlSrc.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i);
    assert(m, 'index 缺少 JSON-LD');
    const data = JSON.parse(m[1]);
    assert(data['@type'] === 'Article', `@type 应为 Article，实际 ${data['@type']}`);
    assert(data.url === SITE, `JSON-LD url 应为 ${SITE}`);
    const a = aboutSrc.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i);
    assert(a, 'about 缺少 JSON-LD');
    assert(JSON.parse(a[1])['@type'] === 'AboutPage', 'about JSON-LD @type 应为 AboutPage');
    return 'Article + AboutPage';
  });

  check('文案锁（交付稿逐字未改）', () => {
    const miss = TEXT_LOCKS.filter((s) => !text.includes(squeeze(s)));
    assert(miss.length === 0, `文案被改动/缺失 ${miss.length} 处：${miss.map((s) => s.slice(0, 14) + '…').join(' | ')}`);
    assert(text.includes('05后女生'), '主体称呼「05后女生」缺失');
    return `${TEXT_LOCKS.length} 条原句 + 主体称呼全部在页面`;
  });

  check('无外链图片 / 脚本 / 样式 / 字体（资源全本地）', () => {
    for (const [label, src] of [['index', htmlSrc], ['about', aboutSrc]]) {
      const badImg = [...src.matchAll(/<img[^>]+src="(https?:)?\/\/[^"]+"/gi)];
      assert(badImg.length === 0, `${label} 发现外链图片 ${badImg.length} 处`);
      const cssBad = [...src.matchAll(/url\(\s*['"]?(https?:)?\/\/[^)'"]+/gi)];
      assert(cssBad.length === 0, `${label} CSS 发现外链资源 ${cssBad.length} 处`);
      const extScript = [...src.matchAll(/<script[^>]+src="[^"]+"/gi)];
      assert(extScript.length === 0, `${label} 发现外部脚本 ${extScript.length} 处`);
      const extCss = [...src.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(https?:)?\/\/[^"]+"/gi)];
      assert(extCss.length === 0, `${label} 发现外部样式 ${extCss.length} 处`);
      assert(!/fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com/i.test(src), `${label} 残留外部字体/CDN 引用`);
      assert(!/data:image\//i.test(src), `${label} 仍残留 base64 内联大图`);
    }
    const imgs = [...htmlSrc.matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1]);
    assert(imgs.length === 4, `index 应有 4 张本地插画，实际 ${imgs.length}`);
    for (const src of imgs) {
      assert(src.startsWith('./assets/'), `img 应指向 ./assets/ 本地文件，实际 ${src}`);
      const p = path.join(ROOT, src.replace(/^\.\//, ''));
      assert(fs.existsSync(p), `图片文件不存在：${src}`);
      assert(fs.statSync(p).size > 10000, `图片文件过小疑似裂图：${src}`);
    }
    return `4 张本地插画全部存在；0 外链资源；0 base64 大图`;
  });

  check('favicon 本地化', () => {
    for (const [label, src] of [['index', htmlSrc], ['about', aboutSrc]]) {
      const m = src.match(/<link\s+rel="icon"[^>]*href="([^"]+)"/i);
      assert(m, `${label} 缺少 favicon 声明`);
      assert(m[1] === './favicon.svg', `${label} favicon 应指向 ./favicon.svg，实际 ${m[1]}`);
    }
    const svg = read('favicon.svg');
    assert(svg.trim().startsWith('<svg') && svg.includes('</svg>'), 'favicon.svg 不是合法 SVG');
    return './favicon.svg';
  });

  check('隐私拼图交互完整', () => {
    const puzzle = /<div class="demo" id="puzzle">([\s\S]*?)<\/div>\s*<\/section>/.exec(htmlSrc);
    assert(puzzle, '缺少 #puzzle 隐私拼图区块');
    const chips = [...puzzle[1].matchAll(/<button class="chip" data-w="(\d+)" aria-pressed="false">([^<]+)<\/button>/g)];
    assert(chips.length === 6, `拼图应有 6 个信息 chip，实际 ${chips.length}`);
    for (const need of ['id="meterFill"', 'id="verdict"']) assert(puzzle[1].includes(need), `拼图缺少 ${need}`);
    assert(htmlSrc.includes("querySelectorAll('#puzzle .chip')"), '拼图点击脚本缺失');
    assert(htmlSrc.includes("c.setAttribute('aria-pressed'"), '拼图 aria-pressed 切换逻辑缺失');
    return `6 个 chip（${chips.map((c) => c[2]).join('/')}）+ 进度条 + 判定`;
  });

  check('周边消费计算器交互完整', () => {
    for (const id of ['price', 'times', 'hours']) {
      assert(new RegExp(`<input type="range" id="${id}"`).test(htmlSrc), `计算器缺少滑杆 #${id}`);
      assert(htmlSrc.includes(`getElementById('${id}')`), `计算器脚本未绑定 #${id}`);
    }
    for (const id of ['priceOut', 'timesOut', 'hoursOut', 'yearCost', 'yearText', 'timeText']) {
      assert(htmlSrc.includes(`id="${id}"`), `计算器缺少输出 #${id}`);
    }
    assert(htmlSrc.includes('+price.value*+times.value*12'), '年花费计算逻辑缺失');
    assert(htmlSrc.includes("addEventListener('input',update)"), '滑杆 input 事件绑定缺失');
    return '3 滑杆 + 年花费/时间输出 + 实时计算逻辑';
  });

  check('友链区块结构（32+1）', () => {
    for (const [label, src] of [['index', htmlSrc], ['about', aboutSrc]]) {
      const m = src.match(/<!-- FLN-CARDS:START -->([\s\S]*?)<!-- FLN-CARDS:END -->/);
      assert(m, `${label} 缺少 FLN-CARDS 标记区间（应由根站 sync-friendlinks.mjs 写入）`);
      const block = m[1];
      assert(block.includes('id="friend-links"'), `${label} 区块缺少 #friend-links`);
      assert(block.includes('fl-grid'), `${label} 区块缺少 fl-grid`);
      const cards = [...block.matchAll(/<a class="fl-card"[^>]*>/g)];
      assert(cards.length >= 33, `${label} 卡片数 ${cards.length}，要求 ≥33（建站时 32 个既有站点 + 站点入口；后续新站只会增加）`);
      const bad = cards.filter((c) => !/target="_blank"/.test(c[0]) || !/rel="noopener/.test(c[0]));
      assert(bad.length === 0, `${label} ${bad.length} 张卡片缺少 target="_blank" 或 rel="noopener"`);
      const home = [...block.matchAll(/<a class="fl-card" href="(https:\/\/dujeongil-galaxy\.github\.io\/)"[^>]*>/g)];
      assert(home.length === 1, `${label} 应有且仅有 1 张站点入口卡片，实际 ${home.length}`);
      const srcTag = block.match(/<a[^>]*data-src-btn="1"[^>]*>/);
      assert(srcTag, `${label} 缺少源码按钮`);
      const srcHref = srcTag[0].match(/href="([^"]+)"/);
      assert(srcHref, `${label} 源码按钮缺少 href`);
      assert(srcHref[1] === GH, `${label} 源码按钮应指向 ${GH}，实际 ${srcHref[1]}`);
      assert(src.includes('friend-links-dark-adapt'), `${label} 缺少深色模式适配样式`);
    }
    const m = htmlSrc.match(/<!-- FLN-CARDS:START -->([\s\S]*?)<!-- FLN-CARDS:END -->/)[1];
    const n = [...m.matchAll(/<a class="fl-card"/g)].length;
    return `index/about 各 ${n} 张卡片（其他站点卡片 + 1 张站点入口）`;
  });

  check('about.html 内容完整', () => {
    const miss = ABOUT_LOCKS.filter((s) => !aboutText.includes(squeeze(s)) && !aboutSrc.includes(s));
    assert(miss.length === 0, `about 缺少：${miss.join(' | ')}`);
    assert(/<a[^>]+href="mailto:tensi2026@choco\.la"/.test(aboutSrc), 'about 邮箱未做 mailto 链接');
    assert(aboutSrc.includes('dujeongil-galaxy.github.io/shuangxiugou/'), 'about 未链接双休购');
    assert(aboutSrc.includes('./index.html'), 'about 缺少返回正文入口');
    return `${ABOUT_LOCKS.length} 项齐全，邮箱 ${EMAIL}`;
  });

  check('robots.txt', () => {
    assert(/User-agent:\s*\*/i.test(robots), 'robots 缺少 User-agent');
    assert(/Allow:\s*\//i.test(robots), 'robots 未允许抓取');
    assert(robots.includes(`Sitemap: ${SITE}sitemap.xml`), `robots 的 Sitemap 行应指向 ${SITE}sitemap.xml`);
    return '允许抓取，Sitemap 指向本站';
  });

  check('sitemap.xml（仅本站公开页）', () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert(locs.length === 2, `sitemap 应只有 2 条 URL（首页 + 关于页），实际 ${locs.length}`);
    assert(locs.includes(SITE) && locs.includes(ABOUT), `sitemap loc 应为 ${SITE} 与 ${ABOUT}`);
    for (const loc of locs) assert(loc.startsWith(SITE), `sitemap 含非本站 URL：${loc}`);
    const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    assert(lastmods.length === 2, '每条 URL 都需要 lastmod');
    const today = new Date().toISOString().slice(0, 10);
    for (const lm of lastmods) {
      assert(/^\d{4}-\d{2}-\d{2}$/.test(lm), `lastmod 格式非法：${lm}`);
      assert(lm <= today, `lastmod ${lm} 晚于今天 ${today}`);
      assert(lm >= '2026-12-31', `lastmod ${lm} 早于建站日 2026-12-31`);
    }
    return `${locs.length} 条 URL，lastmod=${[...new Set(lastmods)].join(',')}`;
  });

  check('许可（MIT · No Claude）', () => {
    const lic = read('LICENSE');
    assert(lic.includes('MIT License'), 'LICENSE 缺少 MIT 正文');
    assert(lic.includes('禁止 Claude 使用'), 'LICENSE 缺少 No Claude 声明');
    const readme = read('README.md');
    assert(readme.includes('禁止 Claude 使用'), 'README 缺少 No Claude 声明');
    assert(readme.includes(GH), 'README 缺少本仓库链接');
    return 'MIT + No Claude';
  });

  check('README 覆盖必备说明', () => {
    const readme = read('README.md');
    const need = [
      ['主题', ['晒证件', '隐私', '奶茶', '周边', '05 后女生']],
      ['功能', ['隐私拼图', '消费计算器']],
      ['技术', ['静态 HTML / CSS / JS', 'assets/', 'fonts']],
      ['友链说明', ['friendlinks.json', 'discover-friendlinks.mjs', 'gen-friendlinks.mjs', 'sync-friendlinks.mjs', '禁止手工编辑']],
      ['与双休购关系', ['双休购', '不折叠进双休购']],
    ];
    const miss = [];
    for (const [label, words] of need) {
      for (const w of words) if (!readme.includes(w)) miss.push(`${label}:${w}`);
    }
    assert(miss.length === 0, `README 缺少：${miss.join(' | ')}`);
    return '主题 / 功能 / 技术 / 友链 / 与双休购关系 / 许可';
  });

  check('CHANGELOG 记账', () => {
    const cl = read('CHANGELOG.md');
    assert(cl.trim().length > 80, 'CHANGELOG 内容过短');
    return `${cl.trim().split('\n').length} 行`;
  });
}

function main() {
  const html = read('index.html');
  const about = read('about.html');
  runChecks(html, about);
  if (process.argv.includes('--selftest')) {
    runSelftest(html, about);
  }

  const failed = results.filter((r) => !r.ok);
  for (const r of results) {
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
  }
  console.log(`\n合计 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length}`);
  if (failed.length) process.exit(1);
}

/* 故障注入：每条规则都要能被变异体判红 */
function runSelftest(html, about) {
  const mutations = [
    ['标题被改', 'index', html.replace('<title>' + TITLE + '</title>', '<title>' + TITLE + '（改）</title>'), '页面标题'],
    ['description 被删', 'index', html.replace(/<meta\s+name="description"[^>]*>/i, ''), 'meta description（150~160 字）'],
    ['description 过短', 'index', html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, '$1写给05后女生：隐私与消费观。$2'), 'meta description（150~160 字）'],
    ['canonical 被改', 'index', html.replace(`rel="canonical" href="${SITE}"`, 'rel="canonical" href="https://example.com/"'), 'canonical（首页 + 关于页）'],
    ['插入外链图片', 'index', html.replace('</body>', '<img src="https://example.com/a.png" alt="" /></body>'), '无外链图片 / 脚本 / 样式 / 字体（资源全本地）'],
    ['插入外部字体', 'index', html.replace('</head>', '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC" rel="stylesheet"></head>'), '无外链图片 / 脚本 / 样式 / 字体（资源全本地）'],
    ['图片文件缺失', 'index', html.replace('./assets/hero-queue.jpg', './assets/missing.jpg'), '无外链图片 / 脚本 / 样式 / 字体（资源全本地）'],
    ['文案被改', 'index', html.replace('这一次，我到底在为什么付费', '这一次，我到底在为什么花钱'), '文案锁（交付稿逐字未改）'],
    ['拼图丢 chip', 'index', html.replace(/<button class="chip" data-w="10" aria-pressed="false">实时定位<\/button>/, ''), '隐私拼图交互完整'],
    ['计算器丢滑杆', 'index', html.replace('id="times"', 'id="times-x"'), '周边消费计算器交互完整'],
    ['卡片丢 rel', 'index', html.replace(/<a class="fl-card"([^>]*?)rel="noopener"/, '<a class="fl-card"$1rel="noreferrer"'), '友链区块结构（32+1）'],
    ['深色适配被删', 'index', html.replace('friend-links-dark-adapt', 'friend-links-dark-removed'), '友链区块结构（32+1）'],
    ['about 缺不折叠声明', 'about', about.replace('不折叠进双休购', '并入双休购'), 'about.html 内容完整'],
    ['about 缺邮箱链接', 'about', about.replace('href="mailto:tensi2026@choco.la"', 'href="#"'), 'about.html 内容完整'],
  ];
  const cases = [
    ['robots 指向别站', { robots: 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n' }, 'robots.txt'],
    ['sitemap lastmod 非法', { sitemap: `<urlset><url><loc>${SITE}</loc><lastmod>2999-01-01</lastmod></url><url><loc>${ABOUT}</loc><lastmod>2026-12-31</lastmod></url></urlset>` }, 'sitemap.xml（仅本站公开页）'],
    ['sitemap 多 URL', { sitemap: `<urlset><url><loc>${SITE}</loc><lastmod>2026-12-31</lastmod></url><url><loc>${ABOUT}</loc><lastmod>2026-12-31</lastmod></url><url><loc>${SITE}extra.html</loc><lastmod>2026-12-31</lastmod></url></urlset>` }, 'sitemap.xml（仅本站公开页）'],
    ['sitemap 指向别站', { sitemap: `<urlset><url><loc>https://example.com/</loc><lastmod>2026-12-31</lastmod></url><url><loc>${ABOUT}</loc><lastmod>2026-12-31</lastmod></url></urlset>` }, 'sitemap.xml（仅本站公开页）'],
  ];

  for (const [label, which, mutated, expectName] of mutations) {
    const snapshot = results.splice(0, results.length);
    try {
      runChecks(which === 'about' ? html : mutated, which === 'about' ? mutated : about);
      const target = results.find((r) => r.name === expectName);
      const ok = target && target.ok === false;
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok, detail: ok ? '按预期失败' : '未能判红（校验失效）' });
    } catch (err) {
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok: false, detail: `异常：${err.message}` });
    } finally {
      results.splice(0, results.length, ...snapshot);
    }
  }
  for (const [label, opts, expectName] of cases) {
    const snapshot = results.splice(0, results.length);
    try {
      runChecks(html, about, opts);
      const target = results.find((r) => r.name === expectName);
      const ok = target && target.ok === false;
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok, detail: ok ? '按预期失败' : '未能判红（校验失效）' });
    } catch (err) {
      snapshot.push({ name: `注入·${label} → ${expectName} 判红`, ok: false, detail: `异常：${err.message}` });
    } finally {
      results.splice(0, results.length, ...snapshot);
    }
  }
}

main();
