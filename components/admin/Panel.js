'use client';
import { useEffect, useMemo, useState } from 'react';
import { makeApi } from '@/lib/admin-api';
import { friendly } from '@/lib/util';
import Articles from './Articles';
import Editor from './Editor';
import Media from './Media';
import Site from './Site';

const TABS = [['articles', 'Articles'], ['write', 'Write'], ['media', 'Media'], ['site', 'Site']];

// The dashboard shell: tabs, shared settings, and one place that shows messages.
export default function Panel({ onOut }) {
  const api = useMemo(() => makeApi(), []);
  const [tab, setTab] = useState('articles');
  const [cfg, setCfg] = useState(null);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => { api.settings().then(setCfg).catch((e) => setErr(friendly(e))); }, [api]);

  const say = (m) => { setNote(m); setTimeout(() => setNote(''), 7000); };
  // After a change that affects the live site: ask Amplify to rebuild it.
  const done = async (m, live = false) => {
    if (!live) return say(m);
    try { say((await api.rebuild()) ? `${m} The site is rebuilding and will be live in about 2 minutes.` : `${m} Add the rebuild link in the Site tab so changes go live automatically.`); }
    catch (e) { say(`${m} But the site could not be rebuilt: ${friendly(e)}`); }
  };
  const go = (t, article = null) => { setEdit(article); setTab(t); window.scrollTo(0, 0); };

  return (
    <>
      <div className="adm-top">
        <b>Editor</b>
        <a href="/" target="_blank" rel="noopener">View site</a>
        <button className="link" onClick={onOut}>Sign out</button>
      </div>
      <div className="adm">
        <div className="tabs" role="tablist">
          {TABS.map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => go(k)}>{n}</button>)}
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        {note && <p className="note" role="status">{note}</p>}
        {cfg && (
          <>
            {tab === 'articles' && <Articles api={api} cfg={cfg} onEdit={(a) => go('write', a)} done={done} />}
            {tab === 'write' && <Editor key={edit?.id || 'new'} api={api} cfg={cfg} article={edit} done={done} onClose={() => go('articles')} />}
            {tab === 'media' && <Media api={api} />}
            {tab === 'site' && <Site api={api} cfg={cfg} setCfg={setCfg} done={done} />}
          </>
        )}
        {!cfg && !err && <p>Loading…</p>}
      </div>
    </>
  );
}
