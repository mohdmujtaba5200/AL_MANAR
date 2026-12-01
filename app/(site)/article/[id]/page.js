import Link from 'next/link';
import { getData } from '@/lib/data';
import { render } from '@/lib/render';
import { By } from '@/components/Card';
import Card from '@/components/Card';
import Share from '@/components/Share';
import { CFG } from '@/lib/config';
import { embedUrl, isFile, excerptOf, safeUrl } from '@/lib/util';

export const dynamicParams = false;

export async function generateStaticParams() {
  const { articles } = await getData();
  return articles.length ? articles.map((a) => ({ id: a.id })) : [{ id: '_' }];
}

const find = async (id) => (await getData()).articles.find((a) => a.id === id);

// Each article gets its own title, description and sharing image for Google, WhatsApp, X and Facebook.
export async function generateMetadata({ params }) {
  const a = await find(params.id);
  if (!a) return { title: 'Not found', robots: { index: false } };
  const description = excerptOf(a, 160);
  return {
    title: a.title,
    description,
    alternates: { canonical: `/article/${a.id}/` },
    openGraph: { type: 'article', title: a.title, description, publishedTime: a.createdAt, modifiedTime: a.updatedAt || a.createdAt, authors: [a.author], images: a.image ? [a.image] : undefined },
    twitter: { card: a.image ? 'summary_large_image' : 'summary', title: a.title, description },
  };
}

export default async function Article({ params }) {
  const d = await getData();
  const a = d.articles.find((x) => x.id === params.id);
  if (!a) return <p className="empty">This article could not be found. It may have been removed.</p>;

  const url = `${CFG.siteUrl}/article/${a.id}/`;
  const related = d.articles.filter((x) => x.id !== a.id && x.category === a.category).slice(0, 3);
  const more = related.length ? related : d.articles.filter((x) => x.id !== a.id).slice(0, 3);
  const video = embedUrl(a.video);
  const ld = {
    '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, datePublished: a.createdAt, dateModified: a.updatedAt || a.createdAt,
    author: { '@type': 'Person', name: a.author }, publisher: { '@type': 'Organization', name: d.site.name }, mainEntityOfPage: url, image: a.image ? [a.image] : undefined,
  };

  return (
    <>
      <article className="read">
        {d.label(a.category) && <p className="kicker"><Link href={`/category/${a.category}`}>{d.label(a.category)}</Link></p>}
        <h1>{a.title}</h1>
        {a.excerpt && <p className="lede">{a.excerpt}</p>}
        <By a={a} />
        {a.image && <figure className="cover"><img src={a.image} alt="" /></figure>}
        {video ? (
          <div className="video"><iframe src={video} title="Video" loading="lazy" allowFullScreen /></div>
        ) : (
          isFile(a.video) && safeUrl(a.video) && <video controls preload="metadata" src={a.video} />
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: render(a.content) }} />
        <Share url={url} title={a.title} />
      </article>
      <section>
        <h2 className="sec">Keep reading</h2>
        <div className="grid">{more.map((x) => <Card key={x.id} a={x} label={d.label(x.category)} />)}</div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
