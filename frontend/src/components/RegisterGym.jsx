import React, { useState } from 'react';

export default function RegisterGym({ onBackToLogin }) {
  // 1. MAKE SURE THIS IS DEFINED EXACTLY AS gymName
  const [gymName, setGymName] = useState(''); 
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      // LINE 44: Ensure 'gymName' matches your state variable above!
      const response = await fetch('http://localhost:3000/api/auth/gym-signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          gym_name: gymName,
          first_name: firstName,
          last_name: lastName,
          email: email,
          password: password
        })
      });

      let data = {};
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { error: await response.text() };
      }

      if (!response.ok) throw new Error(data.error || 'Registration failed');

      setSuccess(true);
      // Clear fields on success
      setGymName('');
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 p-8 rounded-2xl shadow-2xl w-full border border-slate-800 text-slate-100">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-black tracking-tight text-white">Register Gym Brand</h1>
        <p className="text-slate-400 text-xs mt-1">Create an owner account to provision branches & track rosters</p>
      </div>

      {error && <div className="mb-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs py-2.5 px-3 rounded-xl text-center">{error}</div>}
      {success && <div className="mb-4 bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs py-2.5 px-3 rounded-xl text-center">✓ Brand established! Awaiting admin moderation.</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Gym / Brand Name</label>
          <input 
            type="text" 
            required 
            value={gymName} 
            onChange={(e) => setGymName(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" 
            placeholder="e.g., Agimat Martial Arts HQ" 
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">First Name</label>
            <input 
              type="text" 
              required 
              value={firstName} 
              onChange={(e) => setFirstName(e.target.value)} 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" 
            />
          </div>
          <div>
            <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Last Name</label>
            <input 
              type="text" 
              required 
              value={lastName} 
              onChange={(e) => setLastName(e.target.value)} 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" 
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Owner Email Address</label>
          <input 
            type="email" 
            required 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" 
            placeholder="owner@brand.com" 
          />
        </div>

        <div>
          <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Password</label>
          <input 
            type="password" 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" 
            placeholder="••••••••" 
          />
        </div>

        <button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold py-2.5 px-4 rounded-xl transition text-sm shadow-md"
        >
          {loading ? 'Processing System Roster...' : 'Deploy Gym Franchise'}
        </button>
      </form>

      <div className="mt-4 text-center">
        <button onClick={onBackToLogin} className="text-slate-500 hover:text-slate-300 text-xs underline transition">
          Return to Identity Portal
        </button>
      </div>
    </div>
  );
}