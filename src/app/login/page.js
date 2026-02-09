'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        router.push('/');
        router.refresh();
      } else {
        setError('Invalid username or password');
      }
    } catch {
      setError('Connection error');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 40%, #fce7f3 100%)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/80 backdrop-blur shadow-lg shadow-swim-200/40 mb-6">
            <span className="text-4xl">🏊</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">SwimTracker</h1>
          <p className="text-slate-500 text-sm mt-1">Performance · Training · Progress</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-200/40 border border-white/60 p-7">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium">{error}</div>
          )}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm focus:bg-white"
              placeholder="admin"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm focus:bg-white"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-swim-500 to-sky-500 text-white font-semibold rounded-xl hover:from-swim-600 hover:to-sky-600 shadow-lg shadow-swim-500/20 disabled:opacity-50 text-sm"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="text-[11px] text-slate-400 text-center mt-4">
            admin · swimfast2024
          </p>
        </form>
      </div>
    </div>
  );
}
