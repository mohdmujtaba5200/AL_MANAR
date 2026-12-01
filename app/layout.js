import './globals.css';
import { Cinzel, Lora, Plus_Jakarta_Sans, Amiri } from 'next/font/google';
import { getData } from '@/lib/data';
import { CFG } from '@/lib/config';

const head = Cinzel({ subsets: ['latin'], weight: ['600', '700'], variable: '--f-head', display: 'swap' });
const body = Lora({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-body', display: 'swap' });
const ui = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-ui', display: 'swap' });
const ar = Amiri({ subsets: ['arabic'], weight: '700', variable: '--f-ar', display: 'swap' });

export async function generateMetadata() {
  const { site } = await getData();
  return {
    metadataBase: new URL(CFG.siteUrl),
    title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
    description: site.about,
    openGraph: { siteName: site.name, type: 'website', locale: 'en_IN' },
    twitter: { card: 'summary_large_image' },
    alternates: { types: { 'application/rss+xml': '/feed.xml' } },
  };
}

export default function Root({ children }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable} ${ui.variable} ${ar.variable}`}>
      <body>{children}</body>
    </html>
  );
}
