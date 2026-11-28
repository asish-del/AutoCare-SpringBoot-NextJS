'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getSession, clearSession } from '../lib/api';

export default function Nav() {
  const [s, setS] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const sync = () => setS(getSession());
    sync();
    window.addEventListener('session', sync);
    return () => window.removeEventListener('session', sync);
  }, []);
  const role = s?.user?.role;
  return (
    <header className="nav">
      <div className="wrap navrow">
        <Link href="/" className="brand" aria-label="AutoCare Agency home">
          <i className="brand-mark" aria-hidden="true" />AutoCare<span>Agency</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/#services">Services</Link>
          <Link href="/#how-it-works">How it works</Link>
        </nav>
        <nav className="nav-actions" aria-label="Account">
          {role === 'CUSTOMER' && <Link href="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}>My bookings</Link>}
          {role === 'MECHANIC' && <Link href="/mechanic" aria-current={pathname === '/mechanic' ? 'page' : undefined}>My jobs</Link>}
          {role === 'ADMIN' && <Link href="/admin" aria-current={pathname === '/admin' ? 'page' : undefined}>Admin</Link>}
          {s ? (
            <>
              {role === 'CUSTOMER' && <Link href="/book" className="btn" aria-current={pathname === '/book' ? 'page' : undefined}>Book service</Link>}
              <button className="btn ghost" onClick={() => { clearSession(); router.push('/'); }}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" aria-current={pathname === '/login' ? 'page' : undefined}>Sign in</Link>
              <Link href="/book" className="btn" aria-current={pathname === '/book' ? 'page' : undefined}>Book service</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
