import React, { useState, useEffect } from 'react';

export default function AttendanceManager({ token, branchId }) {
  const [activeTab, setActiveTab] = useState('qr'); // 'qr' or 'manual'
  const [qrInput, setQrInput] = useState('');
  const [roster, setRoster] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', isError: false });

  // Auto-focus text entry for physical USB scanner gun emulation
  useEffect(() => {
    if (activeTab === 'qr') {
      const inputField = document.getElementById('qr-scanner-input');
      if (inputField) inputField.focus();
    } else if (activeTab === 'manual' && branchId) {
      loadBranchRoster();
    }
  }, [activeTab, branchId]);

  const loadBranchRoster = async () => {
    setLoadingRoster(true);
    try {
      const res = await fetch(`http://localhost:3000/api/attendance/roster/${branchId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setRoster(data.roster);
    } catch (err) {
      console.error("Error reading branch roster:", err);
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleCheckInSubmit = async (payload) => {
    setFeedback({ message: '', isError: false });
    try {
      const response = await fetch('http://localhost:3000/api/attendance/check-in', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...payload, branch_id: branchId })
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Check-in processed incorrectly');

      setFeedback({ message: data.message, isError: false });
      setQrInput('');
      
      // Refresh list weights if on manual grid layout views
      if (activeTab === 'manual') loadBranchRoster();
    } catch (err) {
      setFeedback({ message: err.message, isError: true });
    }
  };

  const handleQrKeyDown = (e) => {
    if (e.key === 'Enter' && qrInput.trim()) {
      handleCheckInSubmit({ qr_token: qrInput.trim() });
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 text-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">Desk Check-In Terminal</h3>
          <p className="text-xs text-slate-400">Track and log gym attendance metrics real-time.</p>
        </div>

        {/* Tab Selection Controls */}
        <div className="bg-slate-950 p-1 rounded-xl flex gap-1 border border-slate-800">
          <button 
            onClick={() => setActiveTab('qr')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${activeTab === 'qr' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            📟 Scanner Token Mode
          </button>
          <button 
            onClick={() => setActiveTab('manual')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${activeTab === 'manual' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            📋 Manual Roster Check
          </button>
        </div>
      </div>

      {/* Dynamic Status Alert Bar */}
      {feedback.message && (
        <div className={`p-3.5 rounded-xl text-xs font-bold text-center border transition tracking-wide ${
          feedback.isError 
            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          {feedback.isError ? '⚠️ ' : '✅ '} {feedback.message}
        </div>
      )}

      {/* SCANNER INPUT INTERFACE PANEL */}
      {activeTab === 'qr' && (
        <div className="bg-slate-950 p-8 rounded-xl border border-slate-800/80 text-center space-y-4">
          <div className="max-w-xs mx-auto space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Awaiting Scanner Input String</label>
            <input 
              id="qr-scanner-input"
              type="text"
              autoComplete="off"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              onKeyDown={handleQrKeyDown}
              placeholder="Scan pass or type pass token..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-center text-white tracking-widest font-mono text-sm focus:outline-none focus:border-blue-500 transition"
            />
          </div>
          <p className="text-[11px] text-slate-500 italic max-w-sm mx-auto leading-relaxed">
            Tip: Connect any USB/Bluetooth QR scanner hardware. It registers input values as rapid typing and triggers automatically upon striking an internal line return string break.
          </p>
        </div>
      )}

      {/* MANUAL ROSTER INTERFACE GRID */}
      {activeTab === 'manual' && (
        <div className="space-y-4">
          {loadingRoster ? (
            <p className="text-center text-slate-500 text-xs py-8 animate-pulse">Querying active branch rosters...</p>
          ) : roster.length === 0 ? (
            <p className="text-center text-slate-500 text-xs py-8">No students listed under this campus node layout context.</p>
          ) : (
            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Rank Matrix</th>
                    <th className="px-4 py-3">Remaining Balance</th>
                    <th className="px-4 py-3 text-right">Action Gate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {roster.map((student) => (
                    <tr key={student.student_id} className="hover:bg-slate-900/30 transition">
                      <td className="px-4 py-3.5 font-bold text-white">{student.last_name}, {student.first_name}</td>
                      <td className="px-4 py-3.5 font-mono text-slate-400">{student.current_rank || 'White Belt'}</td>
                      <td className="px-4 py-3.5 font-mono text-slate-400">
                        {student.remaining_sessions !== null ? `${student.remaining_sessions} left` : 'Unlimited'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button 
                          onClick={() => handleCheckInSubmit({ student_id: student.student_id })}
                          className="bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white border border-blue-500/20 px-2.5 py-1 rounded-md font-bold transition text-[11px]"
                        >
                          Check In
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}