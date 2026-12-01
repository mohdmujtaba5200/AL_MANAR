// The admin is never listed by Google.
export const metadata = { title: 'Editor', robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return children;
}
