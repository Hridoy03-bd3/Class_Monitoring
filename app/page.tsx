'use client';
import { useEffect, useMemo, useState } from 'react';
import App from '../components/App';
import { configured, supabase, supabaseApi } from '../lib/supabase';

export default function Page() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setAdmin(null);
    if (!email) return;
    // The database only lets a person read their own row in `admins`.
    supabase.from('admins').select('email').then(({ data }) => setAdmin(!!data?.length));
  }, [email]);

  const api = useMemo(() => supabaseApi(!!admin), [admin]);

  if (!configured) return (
    <main className="signin">
      <h1>Almost ready</h1>
      <p>The website is published. Add the two Supabase values in Vercel (Settings, Environment Variables), then redeploy.</p>
    </main>
  );
  if (email === undefined || (email && admin === null)) return <main><p>Loading…</p></main>;
  if (!email) return (
    <main className="signin">
      <h1>Class Monitoring</h1>
      <p>Sign in with your university Google account.</p>
      <button className="primary" onClick={() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })}>Sign in with Google</button>
    </main>
  );

  function download(name: string, text: string) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return <App api={api} admin={!!admin} showCsv={download}
    header={<div className="who"><span>{email} · {admin ? 'Admin' : 'Viewer'}</span><button onClick={() => supabase.auth.signOut()}>Sign out</button></div>} />;
}
