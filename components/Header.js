import Link from 'next/link';
import Nav from './Nav';

export default function Header({ site, menu }) {
  return (
    <>
      <header className="masthead">
        <Link href="/" className="brand" aria-label={`${site.name} home`}>
          {site.name}
          {site.arabic && <span lang="ar" dir="rtl">{site.arabic}</span>}
        </Link>
        <p className="tag">{site.tagline}</p>
      </header>
      <Nav menu={menu} />
    </>
  );
}
