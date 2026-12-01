'use client';
import { useCallback, useEffect, useState } from 'react';
import { friendly } from '@/lib/util';

// Upload photos / short videos and copy their address to use in articles.
export default function Media({ api }) {
  const [files, setFiles] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.media().then(setFiles).catch((e) => { setFiles([]); setMsg(friendly(e)); }), [api]);
  useEffect(() => { load(); }, [load]);

  async function add(list) {
    setBusy(true);
    setMsg('');
    try { for (const f of list) await api.upload(f); await load(); setMsg('Uploaded.'); }
    catch (e) { setMsg(friendly(e)); }
    setBusy(false);
  }
  const copy = async (u) => { try { await navigator.clipboard.writeText(u); setMsg('Address copied.'); } catch { prompt('Copy this address:', u); } };

  return (
    <section className="panel">
      <h2>Photos and videos</h2>
      <p className="hint">Photos are resized automatically. Videos must be under 50 MB; for longer videos use a YouTube or Vimeo link in the article.</p>
      <input type="file" multiple accept="image/*,video/mp4,video/webm" disabled={busy} onChange={(e) => add([...e.target.files])} />
      <p role="status">{busy ? 'Uploading…' : msg}</p>
      <div className="media-grid">
        {(files || []).map((m) => (
          <figure key={m.url}>
            {/\.(mp4|webm)$/.test(m.url) ? <video src={m.url} preload="metadata" /> : <img src={m.url} alt="" loading="lazy" />}
            <button className="btn alt" onClick={() => copy(m.url)}>Copy address</button>
          </figure>
        ))}
      </div>
      {files?.length === 0 && <p className="empty">No uploads yet.</p>}
    </section>
  );
}
