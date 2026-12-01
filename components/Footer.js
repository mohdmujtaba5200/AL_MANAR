import Link from 'next/link';
import Newsletter from './Newsletter';

const SOCIAL = [['x', 'X'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['whatsapp', 'WhatsApp']];

export default function Footer({ site, menu }) {
  const links = SOCIAL.filter(([k]) => site.social[k]);
  return (
    <footer className="foot">
      <div className="foot-in">
        <div>
          <h2>{site.name}</h2>
          <p>{site.about}</p>
          {links.length > 0 && (
            <p className="ui">{links.map(([k, n]) => <a key={k} href={site.social[k]} target="_blank" rel="noopener noreferrer" style={{ marginRight: 14 }}>{n}</a>)}</p>
          )}
        </div>
        <div>
          <h2>Sections</h2>
          <ul className="plain ui">{menu.map((m) => <li key={m.slug}><Link href={`/category/${m.slug}`}>{m.label}</Link></li>)}</ul>
        </div>
        <div>
          <h2>Explore</h2>
          <ul className="plain ui">
            <li><Link href="/page/about">About</Link></li>
            <li><Link href="/page/contact">Contact</Link></li>
            <li><Link href="/page/support">Support us</Link></li>
            <li><a href="/feed.xml">RSS feed</a></li>
          </ul>
        </div>
        <div id="newsletter">
          <h2>Newsletter</h2>
          <p>Get new essays in your inbox.</p>
          <Newsletter />
        </div>
      </div>
      <p className="copy ui">© {new Date().getFullYear()} {site.name}{site.footer ? ` · ${site.footer}` : ''}</p>
    </footer>
  );
}
