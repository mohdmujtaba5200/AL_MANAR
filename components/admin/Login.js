'use client';
import { useState } from 'react';
import { signIn, forgot, resetPassword, currentSession } from '@/lib/auth';
import { friendly } from '@/lib/util';

const TITLES = { in: 'Editor sign-in', new: 'Choose a new password', forgot: 'Reset your password', reset: 'Enter the code we emailed you' };

export default function Login({ onIn }) {
  const [mode, setMode] = useState('in'); // in | new | forgot | reset
  const [f, setF] = useState({ email: '', pw: '', pw2: '', code: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const email = f.email.trim();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      if (mode === 'in') {
        const r = await signIn(email, f.pw);
        if (r.session) return onIn(r.session);
        setPending(r);
        setF({ ...f, pw: '', pw2: '' });
        setMode('new');
      } else if (mode === 'new') {
        if (f.pw !== f.pw2) throw new Error('The two passwords do not match.');
        await pending.newPassword(f.pw);
        onIn(await currentSession());
      } else if (mode === 'forgot') {
        await forgot(email);
        setMode('reset');
        setMsg('We emailed you a code.');
      } else {
        await resetPassword(email, f.code.trim(), f.pw);
        setF({ ...f, pw: '', code: '' });
        setMode('in');
        setMsg('Password changed. Please sign in.');
      }
    } catch (err) {
      setMsg(friendly(err));
    }
    setBusy(false);
  }

  return (
    <div className="adm-login">
      <form className="panel" onSubmit={submit}>
        <h1>{TITLES[mode]}</h1>
        {mode === 'new' && <p className="hint">Use 8+ characters with upper and lower case letters, a number and a symbol.</p>}
        {mode !== 'new' && (
          <label>Email<input type="email" value={f.email} onChange={set('email')} autoComplete="username" required /></label>
        )}
        {mode === 'reset' && <label>Code<input value={f.code} onChange={set('code')} autoComplete="one-time-code" required /></label>}
        {mode !== 'forgot' && (
          <label>{mode === 'in' ? 'Password' : 'New password'}<input type="password" value={f.pw} onChange={set('pw')} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required /></label>
        )}
        {mode === 'new' && <label>Repeat new password<input type="password" value={f.pw2} onChange={set('pw2')} autoComplete="new-password" required /></label>}
        <p className="err" role="alert">{msg}</p>
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : mode === 'forgot' ? 'Send code' : mode === 'in' ? 'Sign in' : 'Save password'}</button>
        {mode === 'in' && <p className="hint"><button type="button" className="link" onClick={() => { setMsg(''); setMode('forgot'); }}>Forgot your password?</button></p>}
        <p className="hint"><a href="/">← Back to the public site</a></p>
      </form>
    </div>
  );
}
