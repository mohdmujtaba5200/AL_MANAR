import Link from 'next/link';
import { excerptOf, fmtDate, readMins, slugify } from '@/lib/util';

export function By({ a }) {
  return (
    <p className="by">
      By <Link href={`/author/${slugify(a.author)}`}><bdi>{a.author}</bdi></Link> · {fmtDate(a.createdAt)} · {readMins(a.content)} min read
    </p>
  );
}

// One article teaser. `compact` hides the summary (used in the home page side list).
export default function Card({ a, label, compact }) {
  const href = `/article/${a.id}`;
  return (
    <article className={compact ? 'card compact' : 'card'}>
      {a.image && !compact && <Link href={href} className="thumb" tabIndex={-1}><img src={a.image} alt="" loading="lazy" /></Link>}
      {label && <p className="kicker"><Link href={`/category/${a.category}`}>{label}</Link></p>}
      <h3><Link href={href}>{a.title}</Link></h3>
      {!compact && <p className="exc">{excerptOf(a)}</p>}
      <By a={a} />
    </article>
  );
}
