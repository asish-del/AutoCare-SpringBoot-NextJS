'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, clearSession } from '../lib/api';

export default function Nav() {
  const [s, setS] = useState(null);
  const router = useRouter();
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
        <Link href="/" className="brand">Auto<span>Care</span> Agency</Link>
        <nav>
          {role === 'CUSTOMER' && (<><Link href="/book">Book Service</Link><Link href="/dashboard">My Bookings</Link></>)}
          {role === 'MECHANIC' && <Link href="/mechanic">My Jobs</Link>}
          {role === 'ADMIN' && <Link href="/admin">Admin</Link>}
          {s ? (
            <button className="btn ghost" onClick={() => { clearSession(); router.push('/'); }}>Logout ({s.user.name.split(' ')[0]})</button>
          ) : (<><Link href="/login">Login</Link><Link href="/register" className="btn">Get Started</Link></>)}
        </nav>
      </div>
    </header>
  );
}
