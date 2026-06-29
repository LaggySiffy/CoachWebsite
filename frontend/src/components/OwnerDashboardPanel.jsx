import React, { useState, useEffect } from 'react';

export default function OwnerDashboardPanel({ user, token }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState('');

  useEffect(() => {
    if (token && user) {
      fetchFranchiseBranches();
    }
  }, [token, user]);

  useEffect(() => {
  if (branches.length > 0 && !selectedBranchId) {
    setSelectedBranchId(branches[0].id);
  }
  }, [branches, selectedBranchId]);

  {selectedBranchId && (
  <div className="mt-8">
    <AttendanceManager token={token} branchId={selectedBranchId} />
  </div>
  )}

  const fetchFranchiseBranches = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/branches/my-franchise', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (response.ok) {
        setBranches(data.branches || []);
      }
    } catch (err) {
      console.error("Error fetching branches:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    try {
      const response = await fetch('http://localhost:3000/api/branches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: branchName, address, phone })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to establish branch');

      setFormSuccess(true);
      setBranchName('');
      setAddress('');
      setPhone('');
      fetchFranchiseBranches();
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
      <div className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-1">Add Location Node</h3>
          <p className="text-xs text-slate-400 mb-4">Deploy an active branch location under your brand.</p>

          {user.role === 'coach' ? (
            <div className="bg-slate-950 border border-slate-800 text-slate-400 text-xs py-4 px-3 rounded-xl text-center italic">
              🔒 Restricted to gym brand owners.
            </div>
          ) : (
            <form onSubmit={handleCreateBranch} className="space-y-4">
              {formError && <div className="bg-rose-950/50 border border-rose-800 text-rose-300 text-xs py-2 px-3 rounded-xl">{formError}</div>}
              {formSuccess && <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs py-2 px-3 rounded-xl">✓ Location recorded!</div>}
              
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Branch Name</label>
                <input type="text" required value={branchName} onChange={(e) => setBranchName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" placeholder="e.g., North District Hub" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Address</label>
                <input type="text" required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" placeholder="Street Name, City" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Contact Phone</label>
                <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition font-mono" placeholder="+63 917 123 4567" />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl transition text-sm shadow-md">
                Provision Branch
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
        <h3 className="text-lg font-bold text-white mb-4">Active Franchise Locations</h3>
        {loading ? (
          <p className="text-slate-500 text-xs py-12 text-center animate-pulse">Scanning branches...</p>
        ) : branches.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-12">No branch locations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs text-slate-400 uppercase tracking-wider bg-slate-950 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Branch Name</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3 rounded-r-xl">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {branches.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-950/40 transition">
                    <td className="px-4 py-4 font-bold text-white">{b.name}</td>
                    <td className="px-4 py-4 text-xs text-slate-400">{b.address || 'N/A'}</td>
                    <td className="px-4 py-4 font-mono text-xs text-blue-400">{b.phone || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
