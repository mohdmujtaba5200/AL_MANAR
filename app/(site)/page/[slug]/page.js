import { getData } from '@/lib/data';
import { render } from '@/lib/render';

export const dynamicParams = false;
export const generateStaticParams = () => ['about', 'contact', 'support'].map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const { pages } = await getData();
  return { title: pages[params.slug]?.title, alternates: { canonical: `/page/${params.slug}/` } };
}

// About / Contact / Support: text comes from Admin > Site > Pages.
export default async function InfoPage({ params }) {
  const { pages, site } = await getData();
  const p = pages[params.slug];
  if (!p) return <p className="empty">Page not found.</p>;
  return (
    <div className="narrow">
      <h1 className="title">{p.title}</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html: render(p.body) }} />
      {params.slug === 'contact' && site.email && <p className="ui">Email: <a href={`mailto:${site.email}`}>{site.email}</a></p>}
    </div>
  );
}
