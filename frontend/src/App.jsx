{/*\frontend\src\app.jsx\*/}
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import RegisterGym from './components/RegisterGym';
import MemberDashboardPanel from './components/MemberDashboardPanel';
import MemberSignup from './components/MemberSignup';
import AnnouncementFeed from './components/AnnouncementFeed';
import SportsCatalog from './pages/SportsCatalog';

// =====================================================================
// GLOBAL NAVIGATION HEADER COMPONENT
// =====================================================================
function GlobalHeader({ token, user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => navigate(token ? '/dashboard' : '/')} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg shadow-blue-600/20 group-hover:bg-blue-500 transition">
            A
          </div>
          <span className="text-xl font-black tracking-tight text-white">
            Agimat<span className="text-blue-500">Portal</span>
          </span>
        </div>

        {/* Dynamic Navigation Links */}
        <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium">
          
          {/* ========================================== */}
          {/* GLOBAL TABS: VISIBLE TO BOTH GUESTS & USERS */}
          {/* ========================================== */}
          <button 
            onClick={() => navigate('/')} 
            className={`transition ${isActive('/') ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            Home
          </button>
          
          <button 
            onClick={() => navigate('/sports')} 
            className={`transition ${isActive('/sports') ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            Sports
          </button>

          {/* ========================================== */}
          {/* CONDITIONAL AUTHENTICATION LINK TRACKERS    */}
          {/* ========================================== */}
          {!token ? (
            <>
              <button 
                onClick={() => navigate('/login')} 
                className={`transition ${isActive('/login') ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Sign In
              </button>
              <button 
                onClick={() => navigate('/member-signup')} 
                className={`bg-slate-950 border border-slate-800 px-3.5 py-1.5 rounded-xl transition ${isActive('/member-signup') ? 'text-blue-400 border-blue-500/30 bg-blue-500/5' : 'text-slate-300 hover:border-slate-700'}`}
              >
                Member Signup
              </button>
              <button 
                onClick={() => navigate('/gym-signup')} 
                className={`text-slate-400 hover:text-white transition hidden md:inline-block ${isActive('/gym-signup') ? 'text-blue-400' : ''}`}
              >
                Register Gym
              </button>
            </>
          ) : (
            <>
              {/* Added a shortcut back to dashboard if logged in */}
              <button 
                onClick={() => navigate('/dashboard')} 
                className={`transition ${isActive('/dashboard') ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Dashboard
              </button>
              <div className="text-right hidden sm:block border-l border-slate-800 pl-4 ml-2">
                <div className="text-xs font-bold text-white">{user?.first_name} {user?.last_name}</div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">{user?.role?.replace('_', ' ')}</div>
              </div>
              <button 
                onClick={onLogout}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 font-semibold py-1.5 px-3.5 rounded-xl text-xs transition"
              >
                Log Out
              </button>
            </>
          )}
        </nav>

      </div>
    </header>
  );
}

// =====================================================================
// HELPER ADMIN DASHBOARD COMPONENT
// =====================================================================
function AdminDashboardPanel({ token }) {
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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full">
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

// =====================================================================
// BRANCH COACH WORKSPACE CONTEXT HUB
// =====================================================================
function CoachDashboardPanel({ user, token }) {
  const [assignments, setAssignments] = useState([]);
  const [activeBranchId, setActiveBranchId] = useState(() => {
    return localStorage.getItem('coach_active_branch_id') || '';
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCoachAssignments();
  }, [token]);

  const fetchCoachAssignments = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/coaches/my-assignments', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        const assignedList = data.assignments || [];
        setAssignments(assignedList);
        
        // Auto-select first branch if none is stored in local context
        if (!activeBranchId && assignedList.length > 0) {
          handleSelectBranch(assignedList[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to parse authorized structures:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBranch = (branchId) => {
    setActiveBranchId(branchId);
    localStorage.setItem('coach_active_branch_id', branchId);
  };

  const activeBranchDetails = assignments.find(b => String(b.id) === String(activeBranchId));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn w-full items-start">
      
      {/* LEFT COLUMN: BRANCH PICKER LAYOUT */}
      <div className="space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-1">Your Assigned Locations</h3>
          <p className="text-xs text-slate-400 mb-4">Select an active operational container to switch your catalog, roster entries, and check-in panels.</p>
          
          {loading ? (
            <p className="text-slate-500 text-xs py-4 text-center animate-pulse">Querying nodes...</p>
          ) : assignments.length === 0 ? (
            <p className="text-slate-500 text-xs py-4 text-center italic">No branches assigned by owner yet.</p>
          ) : (
            <div className="space-y-2">
              {assignments.map((branch) => {
                const isSelected = String(branch.id) === String(activeBranchId);
                return (
                  <div 
                    key={branch.id}
                    onClick={() => handleSelectBranch(branch.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${isSelected ? 'bg-blue-600/10 border-blue-500 text-white shadow-md' : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'}`}
                  >
                    <div>
                      <div className="text-sm font-bold">{branch.name}</div>
                      <div className="text-[11px] opacity-70 font-mono mt-0.5">{branch.address || 'No Address Listed'}</div>
                    </div>
                    {isSelected && (
                      <span className="bg-blue-500 text-slate-950 font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md">
                        Active
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: ACTIVE CONTEXT WORKSPACE SUMMARY */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full">
        {activeBranchDetails ? (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-6 gap-2">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-blue-400 font-bold uppercase bg-blue-500/5 border border-blue-500/20 px-2 py-0.5 rounded">
                  Current Session Container
                </span>
                <h2 className="text-xl font-black text-white mt-1">{activeBranchDetails.name}</h2>
              </div>
              <div className="text-xs text-slate-400 font-mono sm:text-right">
                <div>Tel: {activeBranchDetails.phone || 'N/A'}</div>
                <div>ID: {activeBranchDetails.id}</div>
              </div>
            </div>

            {/* Content Mock Placeholder based on Selected Branch Context */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Roster Metrics</h4>
                <p className="text-2xl font-black text-white">--</p>
                <p className="text-[11px] text-slate-500 mt-1">Active class students linked to this node.</p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Today's Check-ins</h4>
                <p className="text-2xl font-black text-white">0</p>
                <p className="text-[11px] text-slate-500 mt-1">Attendance records initialized at this address.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500">
            <p className="text-sm">No branch selection context active.</p>
            <p className="text-xs mt-1">Please pick a branch from the left selector layout to load operations data.</p>
          </div>
        )}
      </div>

    </div>
  );
}

// =====================================================================
// INTERNAL OPERATIONAL CONTENT SHELL
// =====================================================================
function SportsContent() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('token');
    return saved && saved !== 'undefined' && saved !== 'null' ? saved : '';
  });

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (!savedUser || savedUser === 'undefined' || savedUser === 'null') return null;
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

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
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setEmail('');
    setPassword('');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100 w-full">
      <GlobalHeader token={token} user={user} onLogout={handleLogout} />
      
      <div className="flex-1 flex items-center justify-center p-6 w-full">
        <Routes>
          
          {/* PATH 1: PUBLIC ROOT PLATFORM MATRIX */}
          <Route path="/" element={
            <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-12 animate-fadeIn">
              <div className="max-w-3xl mx-auto text-center space-y-6 py-6">
                <span className="text-blue-500 text-xs font-bold uppercase tracking-widest bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                  Academy Operations Infrastructure
                </span>
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                  Unified Platform for Martial Arts Academies
                </h1>
                <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                  Track student progression tiers, class rosters, check-in sessions, and brand-wide franchise metrics from one unified layout matrix dashboard.
                </p>
                <div className="flex justify-center gap-4 pt-2">
                  <button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-6 rounded-xl transition shadow-lg shadow-blue-600/10 text-sm">
                    Access User Portal
                  </button>
                  <button onClick={() => navigate('/member-signup')} className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold py-2.5 px-6 rounded-xl transition text-sm">
                    Student Signup
                  </button>
                </div>
              </div>

              <div className="grid gap-8 md:grid-cols-3 items-start border-t border-slate-800/60 pt-10 w-full">
                <div className="md:col-span-1 flex justify-center w-full">
                  <AnnouncementFeed />
                </div>
                <div className="md:col-span-2 w-full">
                  <SportsCatalog />
                </div>
              </div>
            </div>
          } />

          {/* ========================================================== */}
          {/* PATH 1.5: STANDALONE FULL-SCREEN SPORTS CATALOG ROUTE     */}
          {/* ========================================================== */}
          <Route path="/sports" element={
            <div className="w-full max-w-5xl mx-auto p-2 sm:p-6 animate-fadeIn self-start mt-4">
              <div className="border-b border-slate-800 pb-4 mb-8">
                <h1 className="text-3xl font-black tracking-tight text-white">Academy Programs Matrix</h1>
                <p className="text-slate-400 text-sm mt-1">Explore active martial arts disciplines, schedules, and structural operational rosters.</p>
              </div>
              <SportsCatalog />
            </div>
          } />

          {/* PATH 2: PORTAL AUTHENTICATION GATEWAY */}
          <Route path="/login" element={
            token ? <Navigate to="/dashboard" replace /> : (
              <div className="w-full max-w-md flex flex-col items-center animate-fadeIn">
                <div className="bg-slate-900 p-8 rounded-2xl shadow-2xl w-full border border-slate-800">
                  <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">Agimat Portal</h1>
                    <p className="text-slate-400 text-sm mt-2">Sign in to check listings, rosters, and invoices</p>
                  </div>

                  {error && <div className="mb-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-sm py-2.5 px-3 rounded-xl text-center">{error}</div>}

                  <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                      <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
                      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition" placeholder="owner@academy.com or parent@mail.com" />
                    </div>
                    <div>
                      <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
                      <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition" placeholder="••••••••" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 shadow-lg">
                      {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                  </form>

                  <div className="mt-6 border-t border-slate-800/60 pt-4 text-center text-xs">
                    <span className="text-slate-400">Are you a student or parent? </span>
                    <button onClick={() => navigate('/member-signup')} className="text-blue-400 hover:underline font-semibold">Create a Member Account Here</button>
                  </div>
                </div>

                <div className="mt-5 text-center text-xs">
                  <span className="text-slate-500">Want to register a gym brand? </span>
                  <button onClick={() => navigate('/gym-signup')} className="text-slate-400 hover:text-white underline font-medium transition">Create Owner Account</button>
                </div>
              </div>
            )
          } />

          {/* PATH 3: STUDENT & PARENT REGISTER SYSTEM */}
          <Route path="/member-signup" element={
            <div className="w-full max-w-md animate-fadeIn">
              <MemberSignup onSwitchToLogin={() => navigate('/login')} />
            </div>
          } />

          {/* PATH 4: FRANCHISE BRAND REGISTRATION */}
          <Route path="/gym-signup" element={
            <div className="max-w-xl w-full flex flex-col items-center animate-fadeIn">
              <RegisterGym onBackToLogin={() => navigate('/login')} />
            </div>
          } />

        {/* PATH 5: SECURE WORKSPACE CORE PANEL */}
        <Route path="/dashboard" element={
          !token || !user ? <Navigate to="/login" replace /> : (
          (user.role === 'adult_student' || user.role === 'parent') ? (
          <MemberDashboardPanel token={token} user={user} handleLogout={handleLogout} />
          ) : (
            <div className="w-full max-w-7xl mx-auto p-6 md:p-12 self-start mt-4">
              <div className="border-b border-slate-800 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-black tracking-tight text-white">Agimat Management System</h1>
                  <p className="text-slate-400 text-sm mt-1">
                    Logged in as: <span className="text-blue-400 font-semibold capitalize">{user.first_name} ({user.role.replace('_', ' ')})</span>
                  </p>
                </div>
              </div>

            {user.role === 'owner' && <OwnerDashboardPanel user={user} token={token} />}
            {user.role === 'coach' && <CoachDashboardPanel user={user} token={token} />}
            {user.role === 'admin' && <AdminDashboardPanel token={token} />}
          </div>
          )
        )
      } />

          {/* SYSTEM FALLBACK DISPATCHER */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

// =====================================================================
// GYM OWNER MULTI-BRANCH & COACH MANAGEMENT PANEL
// =====================================================================
function OwnerDashboardPanel({ user, token }) {
  const [activeTab, setActiveTab] = useState('locations'); // 'locations' | 'coaches'
  const [branches, setBranches] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Branch Form State
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  
  // Coach Form State
  const [coachFirst, setCoachFirst] = useState('');
  const [coachLast, setCoachLast] = useState('');
  const [coachEmail, setCoachEmail] = useState('');
  const [coachPassword, setCoachPassword] = useState('');
  const [selectedBranches, setSelectedBranches] = useState([]);

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    fetchFranchiseData();
  }, [token]);

  const fetchFranchiseData = async () => {
    setLoading(true);
    try {
      // Fetch Branches
      const branchRes = await fetch('http://localhost:3000/api/branches/my-franchise', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const branchData = await branchRes.json();
      if (branchRes.ok) setBranches(branchData.branches || []);

      // Fetch Coaches
      const coachRes = await fetch('http://localhost:3000/api/coaches/my-franchise', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const coachData = await coachRes.json();
      if (coachRes.ok) setCoaches(coachData.coaches || []);
    } catch (err) {
      console.error("Error loading registry structures:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    setFormError(''); setFormSuccess(false);
    try {
      const res = await fetch('http://localhost:3000/api/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: branchName, address, phone })
      });
      if (!res.ok) throw new Error('Failed to establish branch layout location');
      setFormSuccess(true); setBranchName(''); setAddress(''); setPhone('');
      fetchFranchiseData();
    } catch (err) { setFormError(err.message); }
  };

  const handleCreateCoach = async (e) => {
    e.preventDefault();
    setFormError(''); setFormSuccess(false);
    if (selectedBranches.length === 0) {
      setFormError('Please select at least one branch assignment node.');
      return;
    }
    try {
      const res = await fetch('http://localhost:3000/api/coaches/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          first_name: coachFirst, last_name: coachLast,
          email: coachEmail, password: coachPassword,
          branchIds: selectedBranches
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create coach vector profile');
      
      setFormSuccess(true); setCoachFirst(''); setCoachLast(''); setCoachEmail(''); setCoachPassword(''); setSelectedBranches([]);
      fetchFranchiseData();
    } catch (err) { setFormError(err.message); }
  };

  const handleBranchCheckboxChange = (branchId) => {
    setSelectedBranches(prev => 
      prev.includes(branchId) ? prev.filter(id => id !== branchId) : [...prev, branchId]
    );
  };

  return (
    <div className="space-y-6 w-full">
      {/* Sub-Tab Matrix Selection */}
      <div className="flex border-b border-slate-800 gap-2">
        <button onClick={() => { setActiveTab('locations'); setFormError(''); setFormSuccess(false); }} className={`px-4 py-2.5 text-sm font-bold transition border-b-2 ${activeTab === 'locations' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
          Franchise Locations ({branches.length})
        </button>
        <button onClick={() => { setActiveTab('coaches'); setFormError(''); setFormSuccess(false); }} className={`px-4 py-2.5 text-sm font-bold transition border-b-2 ${activeTab === 'coaches' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
          Roster Coaches ({coaches.length})
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500 text-xs py-12 text-center animate-pulse">Syncing core franchise tables...</p>
      ) : activeTab === 'locations' ? (
        /* LOCATIONS TAB MATRIX */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h3 className="text-lg font-bold text-white mb-1">Add Location Node</h3>
            <p className="text-xs text-slate-400 mb-4">Deploy an active branch location under your brand.</p>
            <form onSubmit={handleCreateBranch} className="space-y-4">
              {formError && <div className="bg-rose-950/50 border border-rose-800 text-rose-300 text-xs py-2 px-3 rounded-xl">{formError}</div>}
              {formSuccess && <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs py-2 px-3 rounded-xl">✓ Location recorded!</div>}
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Branch Name</label>
                <input type="text" required value={branchName} onChange={(e) => setBranchName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" placeholder="North District Hub" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Address</label>
                <input type="text" required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" placeholder="Street, City" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Contact Phone</label>
                <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition font-mono" placeholder="+63 917..." />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl transition text-sm shadow-md">Provision Branch</button>
            </form>
          </div>
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit w-full">
            <h3 className="text-lg font-bold text-white mb-4">Active Franchise Locations</h3>
            {branches.length === 0 ? <p className="text-slate-500 text-sm text-center py-12">No branch locations found.</p> : (
              <div className="overflow-x-auto w-full"><table className="w-full text-left text-sm text-slate-300"><thead className="text-xs text-slate-400 uppercase tracking-wider bg-slate-950 border-b border-slate-800"><tr><th className="px-4 py-3 rounded-l-xl">Branch Name</th><th className="px-4 py-3">Address</th><th className="px-4 py-3 rounded-r-xl">Contact</th></tr></thead><tbody className="divide-y divide-slate-800/60">{branches.map((b) => (<tr key={b.id} className="hover:bg-slate-950/40 transition"><td className="px-4 py-4 font-bold text-white">{b.name}</td><td className="px-4 py-4 text-xs text-slate-400">{b.address || 'N/A'}</td><td className="px-4 py-4 font-mono text-xs text-blue-400">{b.phone || 'N/A'}</td></tr>))}</tbody></table></div>
            )}
          </div>
        </div>
      ) : (
        /* COACHES TAB MATRIX */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h3 className="text-lg font-bold text-white mb-1">Onboard New Coach</h3>
            <p className="text-xs text-slate-400 mb-4">Create credential keys and bind them to operating locations.</p>
            <form onSubmit={handleCreateCoach} className="space-y-4">
              {formError && <div className="bg-rose-950/50 border border-rose-800 text-rose-300 text-xs py-2 px-3 rounded-xl">{formError}</div>}
              {formSuccess && <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs py-2 px-3 rounded-xl">✓ Coach registered and linked!</div>}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">First Name</label>
                  <input type="text" required value={coachFirst} onChange={(e) => setCoachFirst(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Last Name</label>
                  <input type="text" required value={coachLast} onChange={(e) => setCoachLast(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Email Address</label>
                <input type="email" required value={coachEmail} onChange={(e) => setCoachEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" placeholder="coach@academy.com" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Temporary Password</label>
                <input type="password" required value={coachPassword} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition" placeholder="••••••••" />
              </div>
              
              {/* Branch Multi-selector Framework */}
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">Authorized Operating Branches</label>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-40 overflow-y-auto space-y-2.5">
                  {branches.length === 0 ? <p className="text-slate-600 text-xs italic">Create a branch location first</p> : branches.map(b => (
                    <label key={b.id} className="flex items-center gap-3 cursor-pointer text-sm text-slate-300 hover:text-white select-none">
                      <input type="checkbox" checked={selectedBranches.includes(b.id)} onChange={() => handleBranchCheckboxChange(b.id)} className="w-4 h-4 rounded border-slate-800 bg-slate-900 text-blue-600 focus:ring-0 focus:ring-offset-0" />
                      <span>{b.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl transition text-sm shadow-md">Deploy Coach Node</button>
            </form>
          </div>
          
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit w-full">
            <h3 className="text-lg font-bold text-white mb-4">Active Staff Roster</h3>
            {coaches.length === 0 ? <p className="text-slate-500 text-sm text-center py-12">No registered coaches found.</p> : (
              <div className="overflow-x-auto w-full"><table className="w-full text-left text-sm text-slate-300"><thead className="text-xs text-slate-400 uppercase tracking-wider bg-slate-950 border-b border-slate-800"><tr><th className="px-4 py-3 rounded-l-xl">Coach Name</th><th className="px-4 py-3">Assigned Nodes</th></tr></thead><tbody className="divide-y divide-slate-800/60">{coaches.map((c) => (<tr key={c.id} className="hover:bg-slate-950/40 transition"><td className="px-4 py-4"><div className="font-bold text-white">{c.first_name} {c.last_name}</div><div className="text-slate-500 text-xs font-mono">{c.email}</div></td><td className="px-4 py-4"><div className="flex flex-wrap gap-1.5">{c.assigned_branches?.map((bn, idx) => (<span key={idx} className="bg-slate-950 text-slate-400 px-2 py-0.5 rounded text-xs border border-slate-800 font-medium">{bn}</span>)) || <span className="text-slate-600 italic text-xs">Unassigned</span>}</div></td></tr>))}</tbody></table></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================================
// TOP-LEVEL MAIN EXPORT WRAPPER
// =====================================================================
export default function Sports() {
  return (
    <Router>
      <SportsContent />
    </Router>
  );
}