import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getData } from '@/lib/data';

// Wraps every public page with the header and footer (the admin does not use this).
export default async function SiteLayout({ children }) {
  const { site, menu } = await getData();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header site={site} menu={menu} />
      <main id="main" className="page">{children}</main>
      <Footer site={site} menu={menu} />
    </>
  );
}
