import React from 'react';
import RegisterGym from '../components/RegisterGym';

export default function PortalLogin({
  email, setEmail, password, setPassword,
  error, setError, loading, setLoading,
  setToken, setUser, onRegister
}) {
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Authentication failed');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-slate-800">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Agimat Portal</h1>
        <p className="text-slate-400 text-sm mt-2">Sign in to check listings, rosters, and invoices</p>
      </div>

      {error && (
        <div className="mb-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-sm py-2.5 px-3 rounded-xl text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
          <input 
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition"
            placeholder="owner@academy.com or parent@mail.com"
          />
        </div>

        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
          <input 
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition"
            placeholder="••••••••"
          />
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 shadow-lg"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-800/60 pt-4 text-center text-xs">
        <span className="text-slate-500">Want to register a gym brand? </span>
        <button 
          onClick={onRegister} 
          className="text-blue-400 hover:underline font-semibold"
        >
          Create Owner Account
        </button>
      </div>
    </div>
  );
}
