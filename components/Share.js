'use client';
import { useState } from 'react';

export default function Share({ url, title }) {
  const [done, setDone] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setDone(true); } catch { prompt('Copy this link:', url); }
  };
  return (
    <p className="share ui">
      <span>Share:</span>
      <a href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href={`https://twitter.com/intent/tweet?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer">X</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <button className="btn alt" onClick={copy}>{done ? 'Link copied' : 'Copy link'}</button>
    </p>
  );
}
