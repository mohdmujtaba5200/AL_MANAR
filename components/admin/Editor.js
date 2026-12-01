'use client';
import { useEffect, useRef, useState } from 'react';
import { render } from '@/lib/render';
import { friendly, words, readMins } from '@/lib/util';

const BLANK = { title: '', author: '', category: '', excerpt: '', content: '', image: '', video: '', featured: false };
const store = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};
const options = (menu) => menu.flatMap((m) => [{ slug: m.slug, label: m.label }, ...(m.children || []).map((c) => ({ slug: c.slug, label: `${m.label} › ${c.label}` }))]);

// Write or edit one article. New articles keep an automatic draft in this browser.
export default function Editor({ api, cfg, article, done, onClose }) {
  const cats = options(cfg.menu);
  const [f, setF] = useState(() => ({ ...BLANK, category: cats[0]?.slug || '', author: store.get('manar_author') || '', ...(article || store.get('manar_draft') || {}) }));
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const ta = useRef();
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => { if (!article) store.set('manar_draft', f); }, [f, article]);
  if (f.category && !cats.some((c) => c.slug === f.category)) cats.push({ slug: f.category, label: f.category });

  // Put markup around the selected text in the article box.
  function ins(before, after = '', fallback = '') {
    const el = ta.current, s = el.selectionStart, e = el.selectionEnd;
    const mid = f.content.slice(s, e) || fallback;
    set('content', f.content.slice(0, s) + before + mid + after + f.content.slice(e));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + mid.length); });
  }
  async function upload(file, then) {
    if (!file) return;
    setErr('');
    try { then(await api.upload(file)); } catch (e) { setErr(friendly(e)); }
  }
  const link = () => { const u = prompt('Link address (https://…)'); if (u) ins('[', `](${u})`, 'link text'); };
  const video = () => { const u = prompt('YouTube, Vimeo or .mp4 address'); if (u) ins('\n\n@video(', ')\n\n', u); };

  async function save(status) {
    if (!f.title.trim() || !f.author.trim()) return setErr('Please add a title and an author.');
    if (status === 'published' && words(f.content) < 5) return setErr('Please write the article text first.');
    if (f.content.length > 300000) return setErr('This article is too long for one entry. Please split it in two.');
    setBusy(true);
    setErr('');
    try {
      const id = article?.id || (await api.uniqueId(f.title));
      const item = { ...f, id, title: f.title.trim(), author: f.author.trim(), createdAt: article?.createdAt || new Date().toISOString() };
      await api.save(item, status);
      store.set('manar_author', item.author);
      if (!article) store.del('manar_draft');
      await done(status === 'published' ? 'Published.' : 'Saved as a draft.', status === 'published' || article?.status === 'published');
      onClose();
    } catch (e) {
      setErr(friendly(e));
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <h2>{article ? 'Edit article' : 'New article'}</h2>
      <label>Title<input value={f.title} maxLength={200} onChange={(e) => set('title', e.target.value)} /></label>
      <div className="two">
        <label>Author<input value={f.author} maxLength={100} onChange={(e) => set('author', e.target.value)} /></label>
        <label>Section<select value={f.category} onChange={(e) => set('category', e.target.value)}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></label>
      </div>
      <label>Summary <span className="hint">(shown on the home page and in Google; optional)</span><textarea rows={2} maxLength={300} value={f.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></label>

      <div className="two">
        <label>Cover photo
          <input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0], (u) => set('image', u))} />
          <input placeholder="or paste an image address" value={f.image} onChange={(e) => set('image', e.target.value)} />
        </label>
        <label>Video <span className="hint">(YouTube or Vimeo link, or upload an .mp4 under 50 MB)</span>
          <input placeholder="https://youtube.com/watch?v=…" value={f.video} onChange={(e) => set('video', e.target.value)} />
          <input type="file" accept="video/mp4,video/webm" onChange={(e) => upload(e.target.files[0], (u) => set('video', u))} />
        </label>
      </div>
      {f.image && <p><img className="thumb-sm" src={f.image} alt="Cover preview" /> <button type="button" className="link dark" onClick={() => set('image', '')}>Remove cover</button></p>}

      <div className="bar-tools" role="toolbar" aria-label="Formatting">
        <button type="button" onClick={() => ins('\n\n## ', '\n\n', 'Heading')}>Heading</button>
        <button type="button" onClick={() => ins('**', '**', 'bold text')}><b>B</b></button>
        <button type="button" onClick={() => ins('*', '*', 'italic text')}><i>I</i></button>
        <button type="button" onClick={() => ins('\n\n> ', '\n\n', 'Quote')}>Quote</button>
        <button type="button" onClick={() => ins('\n\n- ', '\n\n', 'Item')}>List</button>
        <button type="button" onClick={link}>Link</button>
        <label className="filebtn">Photo<input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files[0], (u) => ins('\n\n![', `](${u})\n\n`, 'Caption'))} /></label>
        <button type="button" onClick={video}>Video</button>
        <button type="button" onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</button>
      </div>
      {preview
        ? <div className="prose preview" dangerouslySetInnerHTML={{ __html: render(f.content) }} />
        : <textarea ref={ta} className="body" rows={18} value={f.content} onChange={(e) => set('content', e.target.value)} placeholder="Write here. Leave a blank line between paragraphs." />}
      <p className="hint">{words(f.content)} words · about {readMins(f.content)} min read</p>

      <label className="chk"><input type="checkbox" checked={!!f.featured} onChange={(e) => set('featured', e.target.checked)} /> Feature on the home page</label>
      <p className="err" role="alert">{err}</p>
      <p className="row">
        <button className="btn" disabled={busy} onClick={() => save('published')}>{article?.status === 'published' ? 'Save changes' : 'Publish'}</button>
        {article?.status !== 'published' && <button className="btn alt" disabled={busy} onClick={() => save(article?.status === 'archived' ? 'archived' : 'draft')}>{article?.status === 'archived' ? 'Save (keep archived)' : 'Save draft'}</button>}
        <button className="btn alt" disabled={busy} onClick={onClose}>Cancel</button>
      </p>
    </section>
  );
}
