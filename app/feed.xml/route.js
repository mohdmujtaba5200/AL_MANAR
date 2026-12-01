import { getData } from '@/lib/data';
import { CFG } from '@/lib/config';
import { esc, excerptOf } from '@/lib/util';

export const dynamic = 'force-static';

// RSS feed of the 30 newest articles.
export async function GET() {
  const d = await getData();
  const items = d.articles.slice(0, 30).map((a) => `<item><title>${esc(a.title)}</title><link>${CFG.siteUrl}/article/${a.id}/</link><guid>${CFG.siteUrl}/article/${a.id}/</guid><pubDate>${new Date(a.createdAt).toUTCString()}</pubDate><author>${esc(a.author)}</author><description>${esc(excerptOf(a, 300))}</description></item>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(d.site.name)}</title><link>${CFG.siteUrl}</link><description>${esc(d.site.tagline)}</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
