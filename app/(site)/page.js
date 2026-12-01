import Link from 'next/link';
import { getData } from '@/lib/data';
import Card, { By } from '@/components/Card';
import { excerptOf } from '@/lib/util';

// Home: lead story + 4 side stories, then the latest, then one block per section.
export default async function Home() {
  const d = await getData();
  if (!d.articles.length) return <p className="empty">No articles have been published yet.</p>;

  const lead = d.articles.find((a) => a.featured) || d.articles[0];
  const rest = d.articles.filter((a) => a !== lead);
  const sections = d.menu.map((m) => ({ m, items: d.inCat(m.slug).slice(0, 4) })).filter((s) => s.items.length).slice(0, 6);
  const grid = (items) => <div className="grid">{items.map((a) => <Card key={a.id} a={a} label={d.label(a.category)} />)}</div>;

  return (
    <>
      <section className="hero">
        <article className="lead">
          {lead.image && <Link href={`/article/${lead.id}`} tabIndex={-1}><img src={lead.image} alt="" /></Link>}
          {d.label(lead.category) && <p className="kicker"><Link href={`/category/${lead.category}`}>{d.label(lead.category)}</Link></p>}
          <h2><Link href={`/article/${lead.id}`}>{lead.title}</Link></h2>
          <p className="exc">{excerptOf(lead, 280)}</p>
          <By a={lead} />
        </article>
        <div className="side">{rest.slice(0, 4).map((a) => <Card key={a.id} a={a} label={d.label(a.category)} compact />)}</div>
      </section>

      {rest.length > 4 && (
        <section>
          <h2 className="sec">Latest</h2>
          {grid(rest.slice(4, 13))}
        </section>
      )}

      {sections.map(({ m, items }) => (
        <section key={m.slug}>
          <h2 className="sec"><Link href={`/category/${m.slug}`}>{m.label}</Link><Link className="more" href={`/category/${m.slug}`}>More →</Link></h2>
          {grid(items)}
        </section>
      ))}
    </>
  );
}
