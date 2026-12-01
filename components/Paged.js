'use client';
import { Children, useState } from 'react';

// Shows the first few cards with a "Show more" button. All cards stay in the page HTML for Google.
export default function Paged({ per = 12, children }) {
  const items = Children.toArray(children);
  const [n, setN] = useState(per);
  return (
    <>
      <div className="grid">{items.map((c, i) => <div key={i} hidden={i >= n}>{c}</div>)}</div>
      {n < items.length && <p className="center"><button className="btn alt" onClick={() => setN(n + per)}>Show more</button></p>}
    </>
  );
}
