import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="narrow center" style={{ padding: '80px 20px' }}>
      <h1 className="title">Page not found</h1>
      <p>The page you are looking for may have been moved or removed.</p>
      <p><Link className="btn" href="/">Back to the home page</Link></p>
    </div>
  );
}
