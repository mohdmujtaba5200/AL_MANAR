'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

// Searches the small /search.json file made at build time, so searching costs nothing.
export default function SearchView() {
  const [q, setQ] = useState(useSearchParams().get('q') || '');
  const [list, setList] = useState(null);
  useEffect(() => { fetch('/search.json').then((r) => r.json()).then(setList).catch(() => setList([])); }, []);

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = (list || [])
    .map((a) => ({ a, hay: `${a.t} ${a.a} ${a.c} ${a.e}`.toLowerCase(), title: a.t.toLowerCase() }))
    .filter((x) => terms.every((t) => x.hay.includes(t)))
    .sort((x, y) => terms.filter((t) => y.title.includes(t)).length - terms.filter((t) => x.title.includes(t)).length)
    .slice(0, 50);

  return (
    <>
      <label className="sr" htmlFor="q">Search articles</label>
      <input id="q" className="bigsearch" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, authors and topics" autoFocus />
      {list === null && <p className="empty">Loading…</p>}
      {list && terms.length > 0 && hits.length === 0 && <p className="empty">No articles match “{q}”.</p>}
      <ul className="results">
        {hits.map(({ a }) => (
          <li key={a.id}>
            <p className="kicker">{a.c}</p>
            <h3><Link href={`/article/${a.id}`}>{a.t}</Link></h3>
            <p className="exc">{a.e}</p>
            <p className="by">By <bdi>{a.a}</bdi></p>
          </li>
        ))}
      </ul>
    </>
  );
}
