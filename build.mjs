// 闲月通讯 —— 站点生成脚本（无依赖，node build.mjs 即可）
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, renderMarkdown, escapeHtml } from './lib/markdown.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const config = JSON.parse(await fs.readFile(path.join(root, 'site.config.json'), 'utf8'));
const esc = (s) => escapeHtml(String(s).replace(/"([^"\n]*)"/g, '“$1”'));

const fmtDate = (d) => String(d || '').replace(/-/g, '.');
const year = new Date().getFullYear();

/* ---------- 读取文章 ---------- */
async function listMd(dir) {
  try {
    return (await fs.readdir(dir)).filter((f) => f.endsWith('.md')).sort();
  } catch {
    return [];
  }
}

const articles = [];
const usedSlugs = new Set();
for (const file of await listMd(path.join(root, 'content', 'articles'))) {
  const raw = await fs.readFile(path.join(root, 'content', 'articles', file), 'utf8');
  const { data, body } = parseFrontmatter(raw);
  if (data.draft === true || data.draft === 'true') continue;

  let slug = String(data.slug || '').trim();
  if (!slug) slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  slug = slug.replace(/[\\/\s?#%&]+/g, '-').replace(/^-+|-+$/g, '') || 'post';
  let finalSlug = slug;
  let n = 2;
  while (usedSlugs.has(finalSlug)) finalSlug = `${slug}-${n++}`;
  usedSlugs.add(finalSlug);

  const date = String(data.date || '').slice(0, 10);
  articles.push({
    title: String(data.title || '无标题'),
    summary: String(data.summary || '').replace(/\s*\n+\s*/g, ' ').trim(),
    category: String(data.category || '未分类'),
    date,
    slug: finalSlug,
    bodyHtml: renderMarkdown(body, { base: '../' }),
  });
}
articles.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

/* ---------- 模板片段 ---------- */
const head = (pageTitle, desc, prefix) => `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}assets/styles.css">
</head>`;

const header = (prefix, current) => `<header class="site-header">
  <div class="inner">
    <a class="brand" href="${prefix}index.html">
      <span class="name">${esc(config.name)}</span>
      <span class="latin">${esc(config.latin)}</span>
    </a>
    <nav class="nav">
      <a href="${prefix}index.html"${current === 'home' ? ' aria-current="page"' : ''}>目录</a>
      <a href="${prefix}about.html"${current === 'about' ? ' aria-current="page"' : ''}>关于</a>
    </nav>
  </div>
</header>`;

const footer = (prefix) => `<footer class="site-footer">
  <div class="footer-inner">
    <p class="footer-slogan">${esc(config.slogan)}</p>
    <p class="footer-note">${esc(config.note)}</p>
    <div class="footer-bottom">
      <span>© ${year} ${esc(config.name)}</span>
      <span class="footer-links"><a href="${prefix}index.html">目录</a><a href="${prefix}about.html">关于本站</a></span>
    </div>
  </div>
</footer>`;

/* ---------- 首页 ---------- */
const postItems = articles
  .map(
    (a, idx) => `      <li class="post-item">
        <a class="post-link" href="article/${encodeURIComponent(a.slug)}.html">
          <span class="post-index" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span>
          <span class="post-main">
            <span class="post-meta"><span class="chip">${esc(a.category)}</span><time datetime="${esc(a.date)}">${fmtDate(a.date)}</time></span>
            <span class="post-title">${esc(a.title)}</span>
            ${a.summary ? `<span class="post-summary">${esc(a.summary)}</span>` : ''}
          </span>
        </a>
      </li>`
  )
  .join('\n');

const indexHtml = `${head(`${config.name} · ${config.tagline}`, config.tagline, '')}
<body class="page-home">
${header('', 'home')}
<main>
  <section class="hero container">
    <p class="eyebrow">${esc(config.latin)}</p>
    <h1>${esc(config.name)}</h1>
    <p class="tagline">${esc(config.tagline)}</p>
  </section>
  <section class="index container">
    <div class="section-head"><span>目录</span><span class="count">共 ${articles.length} 篇 · 全部虚构</span></div>
    <ol class="post-list">
${postItems || '      <li class="post-item"><span class="post-link"><span class="post-main"><span class="post-summary">还没有文章。</span></span></span></li>'}
    </ol>
  </section>
</main>
${footer('')}
</body>
</html>
`;

/* ---------- 文章页 ---------- */
function articlePage(a) {
  const pageTitle = `${a.title} · ${config.name}`;
  const desc = a.summary || config.tagline;
  return `${head(pageTitle, desc, '../')}
<body class="page-article">
${header('../')}
<main class="article">
  <a class="back" href="../index.html">← 返回目录</a>
  <div class="article-top">
    <span class="chip">${esc(a.category)}</span>
    <span class="chip chip-ghost">虚构内容</span>
  </div>
  <h1>${esc(a.title)}</h1>
  <div class="article-meta"><time datetime="${esc(a.date)}">${fmtDate(a.date)}</time><span>${esc(config.name)}</span></div>
  <div class="article-body">
${a.bodyHtml}
  </div>
  <aside class="fiction-note">
    <strong>虚构声明</strong>
    <p>本文为虚构创作。文中人物、机构、数据、引语与事件均系杜撰，如有雷同，纯属巧合。请勿将本文作为任何信息依据。</p>
  </aside>
  <nav class="article-nav">
    <a href="../index.html">← 返回目录</a>
    <a href="../about.html">关于本站</a>
  </nav>
  <div class="fiction-mark" aria-hidden="true">虚构内容 · FICTION</div>
</main>
${footer('../')}
</body>
</html>
`;
}

/* ---------- 关于页 ---------- */
async function aboutPage() {
  let title = '关于本站';
  let bodyHtml = '';
  try {
    const raw = await fs.readFile(path.join(root, 'content', 'pages', 'about.md'), 'utf8');
    const { data, body } = parseFrontmatter(raw);
    title = String(data.title || title);
    bodyHtml = renderMarkdown(body, { base: '' }).replace(/\{\{\s*name\s*\}\}/g, esc(config.name));
  } catch {
    bodyHtml = '<p>暂无内容。</p>';
  }
  return `${head(`${title} · ${config.name}`, config.tagline, '')}
<body class="page-about">
${header('', 'about')}
<main class="article">
  <a class="back" href="index.html">← 返回目录</a>
  <h1>${esc(title)}</h1>
  <div class="article-body">
${bodyHtml}
  </div>
</main>
${footer('')}
</body>
</html>
`;
}

/* ---------- 写出 ---------- */
await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(path.join(dist, 'article'), { recursive: true });

await fs.writeFile(path.join(dist, 'index.html'), indexHtml, 'utf8');
await fs.writeFile(path.join(dist, 'about.html'), await aboutPage(), 'utf8');
for (const a of articles) {
  await fs.writeFile(path.join(dist, 'article', `${a.slug}.html`), articlePage(a), 'utf8');
}
await fs.cp(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });
await fs.writeFile(path.join(dist, '.nojekyll'), '', 'utf8');

console.log(`built ${articles.length} article(s) -> ${dist}`);
