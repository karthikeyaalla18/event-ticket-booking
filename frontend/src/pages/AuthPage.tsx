import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

const input = 'mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 focus:border-ink focus:outline-none';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) await login(email, password);
      else await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <section className="hidden flex-col justify-between bg-ink p-10 text-paper md:flex">
        <p className="font-display text-3xl font-extrabold">stubs<span className="text-stamp">.</span></p>
        <div>
          <p className="font-display text-5xl leading-tight">Concerts, talks, matches and plays.</p>
          <p className="mt-4 max-w-sm text-paper/70">Find what's on, pick your seats and keep all your tickets in one place.</p>
        </div>
        <p className="font-mono text-xs text-paper/50">ADMIT ONE · NO. 000001</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <h1 className="font-display text-3xl">{isLogin ? 'Welcome back' : 'Create an account'}</h1>
          <p className="mt-1 text-sm text-muted">{isLogin ? 'Log in to book tickets.' : 'It takes less than a minute.'}</p>

          {!isLogin && (
            <label className="mt-6 block text-sm">Name
              <input className={input} value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
          )}
          <label className="mt-4 block text-sm">Email
            <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="mt-4 block text-sm">Password
            <input className={input} type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>

          {error && <p role="alert" className="mt-4 rounded-lg bg-stamp/10 px-3 py-2 text-sm text-stamp">{error}</p>}

          <button disabled={busy} className="mt-6 w-full rounded-lg bg-ink py-2.5 font-semibold text-paper hover:bg-stamp disabled:opacity-60">
            {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
          </button>
          <p className="mt-4 text-center text-sm text-muted">
            {isLogin ? 'New here? ' : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'} className="font-semibold text-ink underline">
              {isLogin ? 'Create an account' : 'Log in'}
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
