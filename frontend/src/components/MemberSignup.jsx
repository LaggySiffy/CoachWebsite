import React, { useState } from 'react';

export default function MemberSignup({ onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'adult_student',
    gym_id: '', // Add a valid Gym UUID from your database here for testing
    branch_id: '', // Add a valid Branch UUID from your database here for testing
    birthdate: '',
    emergency_name: '',
    emergency_phone: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await fetch('http://localhost:3000/api/auth/member-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Registration failed');
      
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (success) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-md w-full text-center space-y-4">
        <h2 className="text-xl font-bold text-emerald-400">Account Created!</h2>
        <p className="text-slate-400 text-sm">Your student credential matrix has been verified. You can now log into your portal view.</p>
        <button onClick={onSwitchToLogin} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-xl text-sm transition">
          Go to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-lg w-full space-y-4 text-slate-200">
      <h2 className="text-xl font-black text-white border-b border-slate-800 pb-3">Create Member Account</h2>
      
      {error && <p className="text-xs font-semibold text-rose-400 bg-rose-500/5 border border-rose-500/10 p-2 rounded">{error}</p>}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">First Name</label>
          <input type="text" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700"
            value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Last Name</label>
          <input type="text" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700"
            value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Email Address</label>
          <input type="email" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700"
            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Password</label>
          <input type="password" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700"
            value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Account Role</label>
          <select className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700 text-slate-300"
            value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
            <option value="adult_student">Adult Student (Self)</option>
            <option value="parent">Parent / Guardian</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Birthdate</label>
          <input type="date" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700 text-slate-400"
            value={formData.birthdate} onChange={e => setFormData({...formData, birthdate: e.target.value})} />
        </div>
      </div>

      {/* Temporary input fields for connecting database identifiers */}
      <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
        <div>
          <label className="text-[9px] font-mono text-slate-500 block mb-1">Target Gym UUID</label>
          <input type="text" placeholder="Paste Gym ID" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-xs font-mono focus:outline-none"
            value={formData.gym_id} onChange={e => setFormData({...formData, gym_id: e.target.value})} />
        </div>
        <div>
          <label className="text-[9px] font-mono text-slate-500 block mb-1">Target Branch UUID</label>
          <input type="text" placeholder="Paste Branch ID" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-xs font-mono focus:outline-none"
            value={formData.branch_id} onChange={e => setFormData({...formData, branch_id: e.target.value})} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-2">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Emergency Contact Contact Name</label>
          <input type="text" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700"
            value={formData.emergency_name} onChange={e => setFormData({...formData, emergency_name: e.target.value})} />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Emergency Contact Phone</label>
          <input type="text" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm focus:outline-none focus:border-slate-700"
            value={formData.emergency_phone} onChange={e => setFormData({...formData, emergency_phone: e.target.value})} />
        </div>
      </div>

      <div className="pt-4 space-y-2">
        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-sm transition">
          Register Membership
        </button>
        <button type="button" onClick={onSwitchToLogin} className="w-full text-center text-xs text-slate-500 hover:text-slate-400 transition block">
          Already have an account? Sign In
        </button>
      </div>
    </form>
  );
}