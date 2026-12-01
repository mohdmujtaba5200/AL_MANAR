import { Suspense } from 'react';
import SearchView from '@/components/SearchView';

export const metadata = { title: 'Search', robots: { index: false } };

export default function Search() {
  return (
    <div className="narrow">
      <h1 className="title">Search</h1>
      <Suspense fallback={<p className="empty">Loading…</p>}>
        <SearchView />
      </Suspense>
    </div>
  );
}
