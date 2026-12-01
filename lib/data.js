import { readFileSync } from 'node:fs';
import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import { guestDb } from './aws';
import { CFG } from './config';
import { mergeSettings } from './defaults';
import { byDate, slugify } from './util';

// Runs only at build time. If AWS cannot be read, the build fails and the live site stays as it was.
const db = guestDb();

// MANAR_FIXTURE=file.json reads sample tables from a file instead of AWS (for offline testing only).
async function scan(TableName) {
  if (process.env.MANAR_FIXTURE) return JSON.parse(readFileSync(process.env.MANAR_FIXTURE, 'utf8'))[TableName] || [];
  const items = [];
  let ExclusiveStartKey;
  do {
    const r = await db.send(new ScanCommand({ TableName, ExclusiveStartKey }));
    items.push(...(r.Items || []));
    ExclusiveStartKey = r.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
}

let cache;
export const getData = () => (cache ??= load());

async function load() {
  const [rows, settings] = await Promise.all([scan(CFG.tables.articles), scan(CFG.tables.settings)]);
  const { site, menu, pages } = mergeSettings(Object.fromEntries(settings.map((r) => [r.key, r.value])));

  const articles = rows
    .filter((a) => a?.id && a.title && !['draft', 'archived'].includes(a.status))
    .map((a) => ({ ...a, id: String(a.id), author: a.author || site.name, category: slugify(a.category), createdAt: a.createdAt || '1970-01-01T00:00:00.000Z' }))
    .sort(byDate);

  // Every category from the menu (and any used by an article) gets its own page.
  const cats = new Map();
  const walk = (items, parent) => items.forEach((m) => { cats.set(m.slug, { slug: m.slug, label: m.label, parent, hidden: !!m.hidden }); walk(m.children || [], m.slug); });
  walk(menu);
  articles.forEach((a) => a.category && !cats.has(a.category) && cats.set(a.category, { slug: a.category, label: a.category.replace(/-/g, ' '), hidden: true }));

  const label = (slug) => cats.get(slug)?.label || '';
  const inCat = (slug) => {
    const ok = new Set([slug, ...[...cats.values()].filter((c) => c.parent === slug).map((c) => c.slug)]);
    return articles.filter((a) => ok.has(a.category));
  };
  const authors = [...new Set(articles.map((a) => a.author))].map((name) => ({ name, slug: slugify(name) }));

  return {
    site, pages, articles, authors, label, inCat,
    menu: menu.filter((m) => !m.hidden),
    cats: [...cats.values()],
    byAuthor: (slug) => articles.filter((a) => slugify(a.author) === slug),
  };
}
