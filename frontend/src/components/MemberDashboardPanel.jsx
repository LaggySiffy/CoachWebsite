import React, { useEffect, useState } from 'react';

// Reusable SVG icons helper matching the public page design
function SportIcon({ type }) {
  if (type === 'basketball') {
    return (
      <svg className="w-5 h-5 text-orange-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.2 6.2c2.4 2.4 2.4 6.4 0 8.8M17.8 6.2c-2.4 2.4-2.4 6.4 0 8.8M2 12h20M12 2v20" />
      </svg>
    );
  }
  if (type === 'bjj') {
    return (
      <svg className="w-5 h-5 text-indigo-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 text-rose-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

export default function MemberDashboardPanel({ token, handleLogout }) {
  const [memberData, setMemberData] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const daysOfWeek = [
    { dayNum: 1, name: 'Monday' },
    { dayNum: 2, name: 'Tuesday' },
    { dayNum: 3, name: 'Wednesday' },
    { dayNum: 4, name: 'Thursday' },
    { dayNum: 5, name: 'Friday' },
    { dayNum: 6, name: 'Saturday' },
    { dayNum: 7, name: 'Sunday' }
  ];

  useEffect(() => {
    const fetchMemberDashboardPayload = async () => {
      try {
        const [profileRes, classesRes] = await Promise.all([
          fetch('http://localhost:3000/api/member/profile-dashboard', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('http://localhost:3000/api/member/classes', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        const profileData = await profileRes.json();
        const classesData = await classesRes.json();

        if (profileData.success) setMemberData(profileData);
        if (classesData.success) setClasses(classesData.classes);
      } catch (err) {
        console.error("Error synchronizing member workspace views:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMemberDashboardPayload();
  }, [token]);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center animate-pulse text-sm">Syncing your training profiles...</div>;
  }

  if (!memberData || !memberData.profiles.length) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-slate-400 text-sm max-w-sm mb-4">No active student registration files found linked to this platform credential.</p>
        <button onClick={handleLogout} className="bg-slate-900 border border-slate-800 text-slate-300 py-2 px-4 rounded-xl text-xs hover:bg-slate-800 transition">Log Out Session</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Top Hub Header Navigation */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 gap-4">
          <div>
            <span className="bg-indigo-500/10 text-indigo-400 text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-indigo-500/20">
              Student Portal Dashboard
            </span>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">Welcome back, {memberData.profiles[0].first_name}</h1>
          </div>
          <button 
            onClick={handleLogout}
            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium py-2 px-4 rounded-xl transition text-sm self-start md:self-auto"
          >
            Log Out Session
          </button>
        </div>

        {/* Dynamic Section Split: Grid (Left Profile Pass Cards, Right History) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {memberData.profiles.map((profile) => (
              <div key={profile.student_id} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/60 pb-4 gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">{profile.first_name} {profile.last_name}</h2>
                    <span className="text-[11px] font-mono font-bold text-blue-400 bg-blue-500/5 border border-blue-500/10 px-2 py-0.5 rounded-md mt-1 inline-block">
                      Rank Matrix: {profile.current_rank || 'White Belt'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider border self-start sm:self-auto ${
                    profile.registration_status === 'active' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>
                    {profile.registration_status || 'Unregistered'}
                  </span>
                </div>

                {/* Metrics Blocks */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Assigned Campus</span>
                    <span className="text-sm font-semibold text-slate-200 mt-1 block">{profile.branch_name || 'Global Campus'}</span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Membership Pack</span>
                    <span className="text-sm font-semibold text-slate-200 mt-1 block">{profile.package_name || 'None Active'}</span>
                    {profile.remaining_sessions !== null && (
                      <span className="text-xs text-blue-400 font-medium font-mono block mt-0.5">{profile.remaining_sessions} Sessions Left</span>
                    )}
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Statement Balance</span>
                    <span className={`text-sm font-black font-mono mt-1 block ${parseFloat(profile.payment_due) > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      ₱{parseFloat(profile.payment_due || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Digital Check-in Card (Will be linked to the scan system later) */}
                {profile.qr_check_in_token && (
                  <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-center md:text-left space-y-1">
                      <h3 className="text-sm font-bold text-white">Digital Check-In Pass</h3>
                      <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
                        Keep this pass ready. We'll wire the QR engine to this framework in the next phase.
                      </p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl flex flex-col items-center">
                      <div className="w-24 h-24 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-center text-slate-600 text-center text-[10px] p-2 font-mono">
                        QR Pending Integration
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider mt-1.5">ID: {profile.qr_check_in_token.substring(0,6)}...</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right Sidebar Column: Financial Statement Receipts History */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight">Receipt History Ledger</h3>
            <div className="space-y-3">
              {memberData.recentTransactions.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4 text-center">No transaction logs processed.</p>
              ) : (
                memberData.recentTransactions.map((tx) => (
                  <div key={tx.id} className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-200 capitalize">{tx.payment_method}</p>
                      <p className="text-slate-500 font-mono text-[10px] mt-0.5">{tx.reference_number}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-bold text-slate-300 font-mono">₱{parseFloat(tx.amount).toFixed(2)}</p>
                      <span className={`text-[9px] font-semibold rounded px-1.5 py-0.5 capitalize ${
                        tx.status === 'approved' ? 'text-emerald-400 bg-emerald-500/5 border border-emerald-500/10' :
                        tx.status === 'pending' ? 'text-amber-400 bg-amber-500/5 border border-amber-500/10' :
                        'text-rose-400 bg-rose-500/5 border border-rose-500/10'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* NEW SECTION: Interactive Weekly Training Calendar Grid */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              🗓️ Weekly Class Calendar
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">Your available training window based on your active campus location.</p>
          </div>

          {/* Grid Container split across 7 Day Columns */}
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {daysOfWeek.map((day) => {
              // Filter database array entries corresponding to this loop day column
              const dailyClasses = classes.filter(c => c.day_of_week === day.dayNum);

              return (
                <div key={day.dayNum} className="bg-slate-950 border border-slate-800/50 p-3 rounded-xl flex flex-col space-y-3 min-h-[160px]">
                  <div className="border-b border-slate-800/80 pb-1.5 text-center">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">{day.name}</span>
                  </div>

                  <div className="flex-1 space-y-2">
                    {dailyClasses.length === 0 ? (
                      <div className="h-full flex items-center justify-center py-6">
                        <span className="text-[10px] text-slate-600 italic">No classes</span>
                      </div>
                    ) : (
                      dailyClasses.map((item) => (
                        <div key={item.class_id} className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg space-y-1.5 hover:border-slate-700 transition">
                          <div className="flex items-center gap-1.5">
                            <SportIcon type={item.icon_type} />
                            <h4 className="text-[11px] font-bold text-white truncate max-w-[90px]">{item.class_name}</h4>
                          </div>

                          <div className="space-y-0.5 font-mono text-[9px]">
                            <p className="text-blue-400 font-semibold">{item.start_time}</p>
                            <p className="text-slate-500">{item.end_time}</p>
                          </div>

                          {item.coach_first_name && (
                            <div className="pt-1.5 border-t border-slate-800/60 flex items-center gap-1 text-[9px] text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              <span className="truncate">{item.coach_first_name}</span>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}