import { esc, safeUrl, embedUrl, isFile } from './util';

// Article text -> safe HTML. Everything is escaped first, so authors cannot inject scripts.
// Supported: ## heading, **bold**, *italic*, [link](url), > quote, - list, 1. list, ---,
//            ![caption](image-url), @video(youtube/vimeo/mp4 url). Blank line = new paragraph.

const inline = (s) =>
  esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, u) => (safeUrl(u) ? `<img src="${u}" alt="${alt}" loading="lazy">` : ''))
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => (safeUrl(u) ? `<a href="${u}"${u[0] === 'h' ? ' target="_blank"' : ''} rel="noopener noreferrer">${t}</a>` : t))
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

const list = (tag, lines, strip) => `<${tag}>${lines.map((l) => `<li>${inline(l.replace(strip, ''))}</li>`).join('')}</${tag}>`;

export function render(md) {
  return String(md ?? '')
    .replace(/\r/g, '')
    .split(/\n{2,}/)
    .map((b) => {
      b = b.trim();
      let m;
      if (!b) return '';
      if ((m = b.match(/^(#{2,3})\s+(.+)$/))) return `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
      if (/^---+$/.test(b)) return '<hr>';
      if (/^>/.test(b)) return `<blockquote>${b.split('\n').map((l) => inline(l.replace(/^>\s?/, ''))).join('<br>')}</blockquote>`;
      if (/^[-*]\s/.test(b)) return list('ul', b.split('\n'), /^[-*]\s+/);
      if (/^\d+\.\s/.test(b)) return list('ol', b.split('\n'), /^\d+\.\s+/);
      if ((m = b.match(/^@video\((\S+)\)$/))) {
        const e = embedUrl(m[1]);
        if (e) return `<div class="video"><iframe src="${e}" title="Video" loading="lazy" allowfullscreen></iframe></div>`;
        return isFile(m[1]) && safeUrl(m[1]) ? `<video controls preload="metadata" src="${esc(m[1])}"></video>` : '';
      }
      if ((m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
        return safeUrl(m[2]) ? `<figure><img src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ''}</figure>` : '';
      }
      return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`;
    })
    .join('\n');
}
