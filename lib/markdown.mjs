// 极简 Markdown 渲染器（无依赖）
// 支持：frontmatter、标题、段落、加粗/斜体、行内代码、链接、图片、引用、有序/无序列表、分隔线、代码块

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

export function parseFrontmatter(raw) {
  const text = String(raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  const lines = m[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const mm = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!mm) continue;
    const key = mm[1];
    let val = mm[2].trim();
    // 多行块值（YAML 的 | / > 写法）
    if (/^[|>][+-]?$/.test(val)) {
      const style = val[0];
      const block = [];
      let indent = null;
      while (i + 1 < lines.length && (/^\s/.test(lines[i + 1]) || lines[i + 1].trim() === '')) {
        const l = lines[++i];
        if (l.trim() === '') {
          block.push('');
          continue;
        }
        const ind = l.match(/^\s*/)[0].length;
        if (indent === null) indent = ind;
        block.push(l.slice(Math.min(indent, ind)));
      }
      while (block.length && block[block.length - 1] === '') block.pop();
      data[key] = style === '>' ? block.join(' ').replace(/\s+/g, ' ').trim() : block.join('\n');
      continue;
    }
    if (
      (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
      (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
    ) {
      val = val.slice(1, -1);
    }
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    data[key] = val;
  }
  return { data, body: text.slice(m[0].length) };
}

function inline(text) {
  const codes = [];
  // 直引号转中文弯引号，排版更正式
  text = String(text).replace(/"([^"\n]*)"/g, '“$1”');
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[Number(i)] + '</code>');
  return s;
}

function joinSoftBreaks(text) {
  // Markdown 软换行：中文之间直接相连，英文单词之间补空格
  return text.replace(/\n/g, (_, off, whole) => {
    const prev = whole[off - 1] || '';
    const next = whole[off + 1] || '';
    return /[A-Za-z0-9]/.test(prev) && /[A-Za-z0-9]/.test(next) ? ' ' : '';
  });
}

const BLOCK_START = /^(#{1,6})\s|^\s*```|^\s*>|^\s*([-*+]|\d+[.)])\s+/;

export function renderMarkdown(md, opts = {}) {
  const base = opts.base || '';
  const offset = opts.headingOffset ?? 1;
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;
  const isBlank = (s) => /^\s*$/.test(s);

  while (i < lines.length) {
    const line = lines[i];

    if (isBlank(line)) {
      i++;
      continue;
    }

    // 代码块
    if (/^\s*```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push('<pre><code>' + escapeHtml(buf.join('\n')) + '</code></pre>');
      continue;
    }

    // 标题
    let m = line.match(/^(#{1,6})\s+(.*?)\s*$/);
    if (m) {
      const lv = Math.min(6, m[1].length + offset);
      out.push(`<h${lv}>${inline(m[2])}</h${lv}>`);
      i++;
      continue;
    }

    // 分隔线
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      out.push('<hr>');
      i++;
      continue;
    }

    // 引用
    if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      out.push('<blockquote>' + renderMarkdown(buf.join('\n'), { ...opts }) + '</blockquote>');
      continue;
    }

    // 列表
    if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
          items.push(l.replace(/^\s*([-*+]|\d+[.)])\s+/, ''));
          i++;
        } else if (!isBlank(l) && items.length && /^\s{2,}/.test(l)) {
          items[items.length - 1] += ' ' + l.trim();
          i++;
        } else {
          break;
        }
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>` + items.map((t) => '<li>' + inline(joinSoftBreaks(t)) + '</li>').join('') + `</${tag}>`);
      continue;
    }

    // 段落
    const buf = [];
    while (i < lines.length && !isBlank(lines[i]) && !BLOCK_START.test(lines[i])) {
      buf.push(lines[i].trim());
      i++;
    }
    if (buf.length) out.push('<p>' + inline(joinSoftBreaks(buf.join('\n'))) + '</p>');
  }

  let html = out.join('\n');
  // 图片/链接里的 /uploads/xxx 重写为相对路径 assets/uploads/xxx
  html = html.replace(/(src|href)="\/(uploads\/[^"]+)"/g, (_, attr, p) => `${attr}="${base}assets/${p}"`);
  return html;
}
