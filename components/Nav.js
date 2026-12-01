'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

// Category bar: sub-menus on hover/focus (desktop) and a Menu button (phones).
export default function Nav({ menu }) {
  const [open, setOpen] = useState(false);
  const path = usePathname() || '/';
  const on = (href) => (path === href || path === href + '/' ? 'page' : undefined);
  return (
    <nav className="nav" aria-label="Sections">
      <div className="nav-in">
        <button className="burger" aria-expanded={open} onClick={() => setOpen(!open)}>☰ Menu</button>
        <ul className={open ? 'menu open' : 'menu'} onClick={() => setOpen(false)}>
          <li><Link href="/" aria-current={on('/')}>Latest</Link></li>
          {menu.map((m) => {
            const kids = (m.children || []).filter((c) => !c.hidden);
            return (
              <li key={m.slug} className={kids.length ? 'has-sub' : undefined}>
                <Link href={`/category/${m.slug}`} aria-current={on(`/category/${m.slug}`)}>{m.label}</Link>
                {kids.length > 0 && (
                  <ul className="drop">
                    {kids.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`}>{c.label}</Link></li>)}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
        <Link className="nav-act" href="/search">Search</Link>
        <Link className="nav-btn" href="/page/support">Support</Link>
      </div>
    </nav>
  );
}
