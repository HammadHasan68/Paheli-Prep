'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function AuthPanel() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [currentEmail, setCurrentEmail] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('error')) {
      setError(params.get('error_description') || 'Sign-in could not be completed. Please try again.');
    }
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => setCurrentEmail(data.user?.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentEmail(session?.user.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function submit(mode: 'signin' | 'signup') {
    setBusy(true);
    setError('');
    setMessage('');
    const trimmedEmail = email.trim();
    const supabase = createClient();
    const result = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email: trimmedEmail, password })
      : await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
          },
        });
    setBusy(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    if (mode === 'signup' && 'session' in result.data && !result.data.session) {
      setMessage('Check your email to confirm your account, then sign in.');
    } else {
      setCurrentEmail(result.data.user?.email ?? trimmedEmail);
      setMessage(mode === 'signup' ? 'Account created and signed in.' : 'Signed in successfully.');
      router.refresh();
    }
  }

  async function signOut() {
    const { error: signOutError } = await createClient().auth.signOut();
    if (signOutError) setError(signOutError.message);
    else {
      setCurrentEmail(null);
      setMessage('Signed out successfully.');
      router.refresh();
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setError('');
    const { error: oauthError } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/`,
      },
    });
    if (oauthError) {
      setBusy(false);
      setError(oauthError.message);
    }
  }

  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to keep your study library attached to your account across devices.
        </p>
      </div>
      {currentEmail ? (
        <div className="space-y-4">
          <p className="text-sm">Signed in as <strong>{currentEmail}</strong></p>
          <button type="button" onClick={() => void signOut()} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Sign out</button>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy && email.trim() && password.length >= 6) {
              void submit('signin');
            }
          }}
        >
          <button type="button" disabled={busy} onClick={() => void signInWithGoogle()} className="flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold hover:bg-muted disabled:opacity-50">
            <span aria-hidden="true" className="text-lg font-bold text-[#4285F4]">G</span>
            Continue with Google
          </button>
          <div className="flex items-center gap-3 py-1 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or use email<span className="h-px flex-1 bg-border" /></div>
          <label className="block space-y-1 text-sm font-medium">Email
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2" />
          </label>
          <label className="block space-y-1 text-sm font-medium">Password
            <input type="password" autoComplete="current-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2" />
          </label>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={busy || !email.trim() || password.length < 6} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">Sign in</button>
            <button type="button" disabled={busy || !email.trim() || password.length < 6} onClick={() => void submit('signup')} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold disabled:opacity-50">Create account</button>
          </div>
        </form>
      )}
      {message && <p role="status" className="text-sm text-success">{message}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </section>
  );
}
