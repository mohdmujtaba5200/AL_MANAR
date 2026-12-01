'use client';
import { useEffect, useState } from 'react';
import { friendly, slugify } from '@/lib/util';

const slugs = (items) => items.flatMap((m) => [m.slug, ...slugs(m.children || [])]).filter(Boolean);

// Drops empty rows and gives every new category a unique web address (slug). Existing slugs never change.
function fixMenu(items) {
  const taken = new Set(slugs(items));
  const walk = (list) =>
    list.filter((m) => m.label.trim()).map((m) => {
      let s = m.slug;
      if (!s) {
        const base = slugify(m.label) || 'section';
        s = base;
        for (let n = 2; taken.has(s); n++) s = `${base}-${n}`;
        taken.add(s);
      }
      return { ...m, label: m.label.trim(), slug: s, children: walk(m.children || []) };
    });
  return walk(items);
}

function MenuList({ items, set, sub }) {
  const upd = (i, patch) => set(items.map((m, j) => (j === i ? { ...m, ...patch } : m)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const c = [...items];
    [c[i], c[j]] = [c[j], c[i]];
    set(c);
  };
  return (
    <ul className={sub ? 'mlist sub' : 'mlist'}>
      {items.map((m, i) => (
        <li key={m.slug || `new${i}`}>
          <div className="mrow">
            <input value={m.label} placeholder="Name" aria-label="Section name" onChange={(e) => upd(i, { label: e.target.value })} />
            <button type="button" aria-label="Move up" onClick={() => move(i, -1)}>↑</button>
            <button type="button" aria-label="Move down" onClick={() => move(i, 1)}>↓</button>
            <label className="chk"><input type="checkbox" checked={!m.hidden} onChange={(e) => upd(i, { hidden: !e.target.checked })} /> Show</label>
            {!sub && <button type="button" onClick={() => upd(i, { children: [...(m.children || []), { label: '', hidden: false, children: [] }] })}>+ Sub-section</button>}
            <button type="button" className="danger" onClick={() => set(items.filter((_, j) => j !== i))}>Remove</button>
          </div>
          {!!m.children?.length && <MenuList items={m.children} set={(c) => upd(i, { children: c })} sub />}
        </li>
      ))}
    </ul>
  );
}

// Site name, menu bar, About/Contact/Support pages, rebuild link and subscribers.
export default function Site({ api, cfg, setCfg, done }) {
  const [site, setSite] = useState(cfg.site);
  const [menu, setMenu] = useState(cfg.menu);
  const [pages, setPages] = useState(cfg.pages);
  const [hook, setHook] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.hook().then(setHook).catch(() => {}); }, [api]);

  const field = (k, label, props = {}) => <label>{label}<input value={site[k] || ''} onChange={(e) => setSite({ ...site, [k]: e.target.value })} {...props} /></label>;
  const social = (k, label) => <label>{label}<input placeholder="https://…" value={site.social[k] || ''} onChange={(e) => setSite({ ...site, social: { ...site.social, [k]: e.target.value } })} /></label>;
  const page = (k) => (
    <div key={k}>
      <label>{k[0].toUpperCase() + k.slice(1)} page title<input value={pages[k].title} onChange={(e) => setPages({ ...pages, [k]: { ...pages[k], title: e.target.value } })} /></label>
      <label>Text<textarea rows={6} value={pages[k].body} onChange={(e) => setPages({ ...pages, [k]: { ...pages[k], body: e.target.value } })} /></label>
    </div>
  );

  async function run(fn) {
    setBusy(true);
    setMsg('');
    try { await fn(); } catch (e) { setMsg(friendly(e)); }
    setBusy(false);
  }
  const saveAll = () => run(async () => {
    const next = { site, menu: fixMenu(menu), pages };
    await api.saveSettings(next);
    setCfg(next);
    setMenu(next.menu);
    await done('Site settings saved.', true);
  });
  const saveHook = () => run(async () => { await api.setHook(hook.trim()); setMsg('Rebuild link saved.'); });
  const rebuild = () => run(async () => done((await api.rebuild()) ? 'Rebuild started.' : 'Paste and save the rebuild link first.'));
  const csv = () => run(async () => {
    const rows = await api.subscribers();
    const blob = new Blob(['email,subscribed_at\n' + rows.map((r) => `${r.email},${r.at || ''}`).join('\n')], { type: 'text/csv' });
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'subscribers.csv' }).click();
  });

  return (
    <>
      <section className="panel">
        <h2>Site details</h2>
        <div className="two">{field('name', 'Site name')}{field('arabic', 'Name in Arabic script (optional)', { dir: 'rtl' })}</div>
        {field('tagline', 'Tagline')}
        <label>About (shown in the footer and Google)<textarea rows={3} value={site.about} onChange={(e) => setSite({ ...site, about: e.target.value })} /></label>
        <div className="two">{field('email', 'Contact email', { type: 'email' })}{field('footer', 'Footer line (optional)')}</div>
        <div className="two">{social('x', 'X (Twitter) link')}{social('instagram', 'Instagram link')}{social('youtube', 'YouTube link')}{social('whatsapp', 'WhatsApp channel link')}</div>
      </section>

      <section className="panel">
        <h2>Menu bar (sections)</h2>
        <p className="hint">Rename, reorder, hide or add sections. A hidden section stays on the site but leaves the menu. Articles in a removed section stay on the site.</p>
        <MenuList items={menu} set={setMenu} />
        <button type="button" className="btn alt" onClick={() => setMenu([...menu, { label: '', hidden: false, children: [] }])}>+ Add section</button>
      </section>

      <section className="panel">
        <h2>Pages</h2>
        <p className="hint">Same formatting as articles: ## heading, **bold**, [link](https://…), blank line between paragraphs.</p>
        {['about', 'contact', 'support'].map(page)}
      </section>

      <p className="row">
        <button className="btn" disabled={busy} onClick={saveAll}>{busy ? 'Saving…' : 'Save and publish site changes'}</button>
        <span role="status" className="err">{msg}</span>
      </p>

      <section className="panel">
        <h2>Going live automatically</h2>
        <p className="hint">The public site is rebuilt when you publish. Paste the Amplify “incoming webhook” address here once (Amplify → Hosting → Build settings → Incoming webhooks). Keep it private.</p>
        <input type="password" placeholder="https://webhooks.amplify.ap-south-1.amazonaws.com/…" value={hook} onChange={(e) => setHook(e.target.value)} />
        <p className="row"><button className="btn alt" disabled={busy} onClick={saveHook}>Save link</button><button className="btn alt" disabled={busy} onClick={rebuild}>Rebuild site now</button><button className="btn alt" disabled={busy} onClick={csv}>Download subscribers (CSV)</button></p>
      </section>
    </>
  );
}
