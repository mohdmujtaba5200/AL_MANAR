'use client';
import { useEffect, useState } from 'react';
import Login from '@/components/admin/Login';
import Panel from '@/components/admin/Panel';
import { currentSession, signOut } from '@/lib/auth';

// /admin: shows the sign-in form, or the editor dashboard once signed in.
export default function Admin() {
  const [session, setSession] = useState(undefined);
  useEffect(() => { currentSession().then(setSession); }, []);

  if (session === undefined) return <p className="center" style={{ padding: 60 }}>Loading…</p>;
  return session ? <Panel onOut={() => { signOut(); setSession(null); }} /> : <Login onIn={setSession} />;
}
