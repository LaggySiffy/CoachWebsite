import React from 'react';

export default function Header({ 
  token, 
  user, 
  handleLogout, 
  setViewStates 
}) {
  return (
    <header className="sticky top-0 z-50 w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Identity / Home Trigger */}
        <div 
          onClick={() => setViewStates('home')} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <span className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm tracking-tighter shadow-md group-hover:bg-indigo-500 transition">
            A
          </span>
          <span className="text-lg font-black tracking-tight text-white group-hover:text-slate-200 transition">
            Agimat<span className="text-indigo-400">OS</span>
          </span>
        </div>

        {/* Dynamic Navigation Links */}
        <nav className="flex items-center gap-6 text-sm">
          {!token ? (
            // ==================== GUEST LINKS ====================
            <div className="flex items-center gap-4 sm:gap-6 font-medium text-slate-400">
              <button 
                onClick={() => setViewStates('home')} 
                className="hover:text-white transition"
              >
                Home
              </button>
              <button 
                onClick={() => setViewStates('login')} 
                className="hover:text-white transition"
              >
                Sign In
              </button>
              <button 
                onClick={() => setViewStates('member-signup')} 
                className="bg-slate-950 text-slate-200 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-xl text-xs transition"
              >
                Member Sign Up
              </button>
              <button 
                onClick={() => setViewStates('gym-signup')} 
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition hidden md:block"
              >
                Register Gym Brand
              </button>
            </div>
          ) : (
            // ==================== AUTHENTICATED USER STATES ====================
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="text-right hidden sm:block">
                <span className="text-xs font-bold text-white block">
                  {user?.first_name} {user?.last_name}
                </span>
                <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.2 rounded-md uppercase tracking-wider block mt-0.5">
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
              
              <button 
                onClick={handleLogout}
                className="bg-rose-950/40 hover:bg-rose-900/60 border border-rose-900/30 text-rose-400 font-semibold py-1.5 px-3.5 rounded-xl text-xs transition"
              >
                Log Out
              </button>
            </div>
          )}
        </nav>

      </div>
    </header>
  );
}