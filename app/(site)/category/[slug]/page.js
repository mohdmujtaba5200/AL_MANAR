import Link from 'next/link';
import { getData } from '@/lib/data';
import Card from '@/components/Card';
import Paged from '@/components/Paged';

export const dynamicParams = false;

export async function generateStaticParams() {
  const { cats } = await getData();
  return cats.length ? cats.map((c) => ({ slug: c.slug })) : [{ slug: '_' }];
}

export async function generateMetadata({ params }) {
  const d = await getData();
  const label = d.label(params.slug);
  return { title: label || 'Not found', description: `Latest ${label} articles on ${d.site.name}.`, alternates: { canonical: `/category/${params.slug}/` } };
}

export default async function Category({ params }) {
  const d = await getData();
  const label = d.label(params.slug);
  if (!label) return <p className="empty">This section does not exist.</p>;
  const items = d.inCat(params.slug);
  const kids = d.cats.filter((c) => c.parent === params.slug && !c.hidden);

  return (
    <>
      <h1 className="title">{label}</h1>
      {kids.length > 0 && <p className="chips ui">{kids.map((c) => <Link key={c.slug} href={`/category/${c.slug}`}>{c.label}</Link>)}</p>}
      {items.length ? (
        <Paged per={12}>{items.map((a) => <Card key={a.id} a={a} />)}</Paged>
      ) : (
        <p className="empty">No articles in this section yet.</p>
      )}
    </>
  );
}
