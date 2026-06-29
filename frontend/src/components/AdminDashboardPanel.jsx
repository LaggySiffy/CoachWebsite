import React, { useState, useEffect } from 'react';

export default function AdminDashboardPanel({ token }) {
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/admin/gyms/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setGyms(data.gyms || []);
    } catch (err) {
      console.error("Admin monitoring query failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (gymId, targetStatus) => {
    try {
      const response = await fetch('http://localhost:3000/api/admin/gyms/update-status', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ gymId, status: targetStatus }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to change state');

      alert(`Success: Gym state updated to ${targetStatus}!`);
      fetchAdminData();
    } catch (err) {
      alert(`Error updating brand status: ${err.message}`);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <h3 className="text-lg font-bold text-white mb-2">Global Accounts Ledger</h3>
      {loading ? (
        <p className="text-slate-500 text-sm py-12 text-center animate-pulse">Analyzing system database tables...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs text-slate-400 uppercase tracking-wider bg-slate-950 border-b border-slate-800">
              <tr>
                <th className="px-4 py-3 rounded-l-xl">Gym</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 rounded-r-xl text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {gyms.map((gym) => (
                <tr key={gym.id} className="hover:bg-slate-950/40 transition">
                  <td className="px-4 py-4">
                    <div className="font-medium text-white">{gym.name}</div>
                    <div className="text-slate-500 text-xs font-mono">Gym ID: {gym.id}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-white">{gym.owner_first_name} {gym.owner_last_name}</div>
                    <div className="text-slate-500 text-xs font-mono">{gym.owner_email}</div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="bg-slate-950 text-slate-400 px-2 py-0.5 rounded text-xs border border-slate-800">{gym.status}</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleUpdateStatus(gym.id, 'approved')} className="bg-emerald-600 text-white text-xs py-1 px-2 rounded hover:bg-emerald-500">Approve</button>
                      <button onClick={() => handleUpdateStatus(gym.id, 'denied')} className="bg-rose-950 text-rose-400 text-xs py-1 px-2 rounded border border-rose-900 hover:bg-rose-900">Deny</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
