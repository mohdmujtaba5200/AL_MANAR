'use client';
import { useCallback, useEffect, useState } from 'react';
import { friendly, fmtDate } from '@/lib/util';

const TABS = [['published', 'Published'], ['draft', 'Drafts'], ['archived', 'Archived']];

// List of articles with Edit / Archive / Restore / Publish / Delete (also for several at once).
export default function Articles({ api, onEdit, done }) {
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('published');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.articles().then(setRows).catch((e) => setErr(friendly(e))), [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => setSel([]), [tab]);

  if (!rows) return <p>{err || 'Loading…'}</p>;
  const shown = rows.filter((a) => a.status === tab && `${a.title} ${a.author}`.toLowerCase().includes(q.toLowerCase()));
  const chosen = rows.filter((a) => sel.includes(a.id));

  // Runs an action on one or many articles, then refreshes the list and the live site.
  async function run(list, fn, msg, live) {
    setBusy(true);
    try { await Promise.all(list.map(fn)); setSel([]); await load(); await done(msg, live); }
    catch (e) { setErr(friendly(e)); }
    setBusy(false);
  }
  const move = (list, status, msg) => run(list, (a) => api.save(a, status), msg, true);
  const del = (list) =>
    confirm(list.length === 1 ? `Delete "${list[0].title}" permanently? This cannot be undone.` : `Delete ${list.length} articles permanently? This cannot be undone.`) &&
    run(list, (a) => api.remove(a), 'Deleted.', list.some((a) => a.status === 'published'));

  return (
    <section className="panel">
      <div className="tabs sub">
        {TABS.map(([k, n]) => <button key={k} aria-selected={tab === k} onClick={() => setTab(k)}>{n} ({rows.filter((a) => a.status === k).length})</button>)}
      </div>
      <input type="search" placeholder="Search by title or author" value={q} onChange={(e) => setQ(e.target.value)} />
      {err && <p className="err" role="alert">{err}</p>}
      {chosen.length > 0 && (
        <p className="row">
          <b>{chosen.length} selected</b>
          {tab === 'published' ? <button className="btn alt" disabled={busy} onClick={() => move(chosen, 'archived', 'Archived.')}>Archive</button>
            : <button className="btn alt" disabled={busy} onClick={() => move(chosen, 'published', 'Published.')}>{tab === 'draft' ? 'Publish' : 'Restore'}</button>}
          <button className="btn danger" disabled={busy} onClick={() => del(chosen)}>Delete</button>
        </p>
      )}
      {shown.length === 0 && <p className="empty">Nothing here.</p>}
      {shown.map((a) => (
        <div className="item" key={a.id}>
          <input type="checkbox" aria-label={`Select ${a.title}`} checked={sel.includes(a.id)} onChange={(e) => setSel(e.target.checked ? [...sel, a.id] : sel.filter((x) => x !== a.id))} />
          <div>
            <b>{a.title}</b><br />
            <small>{a.author} · {fmtDate(a.createdAt)}</small>
          </div>
          {a.status === 'published' && <a className="btn alt" href={`/article/${a.id}/`} target="_blank" rel="noopener">View</a>}
          <button className="btn alt" onClick={() => onEdit(a)}>Edit</button>
          {a.status === 'published'
            ? <button className="btn alt" disabled={busy} onClick={() => move([a], 'archived', 'Archived.')}>Archive</button>
            : <button className="btn alt" disabled={busy} onClick={() => move([a], 'published', 'Published.')}>{a.status === 'draft' ? 'Publish' : 'Restore'}</button>}
          <button className="btn danger" disabled={busy} onClick={() => del([a])}>Delete</button>
        </div>
      ))}
    </section>
  );
}
