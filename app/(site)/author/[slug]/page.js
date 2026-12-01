import { getData } from '@/lib/data';
import Card from '@/components/Card';
import Paged from '@/components/Paged';

export const dynamicParams = false;

export async function generateStaticParams() {
  const { authors } = await getData();
  return authors.length ? authors.map((a) => ({ slug: a.slug })) : [{ slug: '_' }];
}

export async function generateMetadata({ params }) {
  const d = await getData();
  const name = d.authors.find((a) => a.slug === params.slug)?.name;
  return { title: name ? `Articles by ${name}` : 'Not found', alternates: { canonical: `/author/${params.slug}/` } };
}

export default async function Author({ params }) {
  const d = await getData();
  const name = d.authors.find((a) => a.slug === params.slug)?.name;
  if (!name) return <p className="empty">This author page does not exist.</p>;
  const items = d.byAuthor(params.slug);
  return (
    <>
      <p className="kicker">Author</p>
      <h1 className="title">{name}</h1>
      <p className="ui muted">{items.length} {items.length === 1 ? 'article' : 'articles'}</p>
      <Paged per={12}>{items.map((a) => <Card key={a.id} a={a} label={d.label(a.category)} />)}</Paged>
    </>
  );
}
