import { getData } from '@/lib/data';
import { CFG } from '@/lib/config';

export const dynamic = 'force-static';

// Lists every page for Google (/sitemap.xml).
export default async function sitemap() {
  const d = await getData();
  const u = (p) => `${CFG.siteUrl}${p}`;
  const date = (x) => { const t = new Date(x); return isNaN(t) ? undefined : t; };
  return [
    { url: u('/'), changeFrequency: 'hourly', priority: 1 },
    ...d.cats.map((c) => ({ url: u(`/category/${c.slug}/`), changeFrequency: 'daily', priority: 0.6 })),
    ...d.authors.map((a) => ({ url: u(`/author/${a.slug}/`), changeFrequency: 'weekly', priority: 0.4 })),
    ...['about', 'contact', 'support'].map((p) => ({ url: u(`/page/${p}/`), changeFrequency: 'monthly', priority: 0.3 })),
    ...d.articles.map((a) => ({ url: u(`/article/${a.id}/`), lastModified: date(a.updatedAt || a.createdAt), priority: 0.8 })),
  ];
}
