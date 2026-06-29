import React, { useState, useEffect } from 'react';
import SportIcon from '../components/ui/SportIcon';

export default function PublicGuestPage({ onEnterPortal }) {
  const [sports, setSports] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSport, setSelectedSport] = useState(null);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const [sportsRes, announcementsRes] = await Promise.all([
          fetch('http://localhost:3000/api/public/sports'),
          fetch('http://localhost:3000/api/public/announcements')
        ]);
        
        const sportsData = await sportsRes.json();
        const announcementsData = await announcementsRes.json();

        if (sportsData.success) setSports(sportsData.sports);
        if (announcementsData.success) setAnnouncements(announcementsData.announcements);
      } catch (err) {
        console.error("Error executing public feed synchronization:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPublicData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-6 mb-10 gap-4">
          <div>
            <span className="bg-blue-500/10 text-blue-400 text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-blue-500/20">
              Public Discovery Page
            </span>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">Agimat Martial Arts & Sports Hub</h1>
          </div>
          <button 
            onClick={onEnterPortal}
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold py-2.5 px-5 rounded-xl transition shadow-lg self-start sm:self-auto"
          >
            Management Portal Sign In →
          </button>
        </div>

        {loading ? (
          <p className="text-slate-500 text-center py-20 animate-pulse text-sm">Synchronizing academy directories...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  🏀 Available Training Catalog
                </h2>
              </div>

              {!selectedSport ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sports.map((sport) => (
                    <div 
                      key={sport.id} 
                      onClick={() => setSelectedSport(sport)}
                      className="bg-slate-900 border border-slate-800/80 hover:border-slate-700 p-5 rounded-2xl flex flex-col justify-between cursor-pointer transition transform hover:-translate-y-0.5 group"
                    >
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 group-hover:border-slate-700 transition">
                            <SportIcon type={sport.iconType} />
                          </div>
                          <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition">{sport.name}</h3>
                        </div>
                        <p className="text-slate-400 text-xs leading-relaxed line-clamp-3">{sport.description}</p>
                      </div>
                      
                      <div className="mt-5 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Click to see coaches</span>
                        <span className="text-blue-400 font-mono font-medium bg-blue-500/5 border border-blue-500/10 px-2 py-0.5 rounded-md">
                          {sport.coaches?.length || 0} Offered
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl space-y-6 animate-fadeIn">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                      <SportIcon type={selectedSport.iconType} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-extrabold text-white">{selectedSport.name}</h3>
                      <p className="text-slate-400 text-xs font-mono">Structured Session Window: <span className="text-blue-400 font-semibold">{selectedSport.schedule}</span></p>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <h4 className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-1">Course Description</h4>
                    <p className="text-slate-300 text-xs leading-relaxed">{selectedSport.description}</p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-200 tracking-tight">Available Program Instructors</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedSport.coaches && selectedSport.coaches.length > 0 ? (
                        selectedSport.coaches.map((coach) => (
                          <div key={coach.id} className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl space-y-1.5">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-black text-white capitalize">
                                {coach.first_name[0]}
                              </div>
                              <span className="text-sm font-bold text-white">{coach.first_name} {coach.last_name}</span>
                            </div>
                            <p className="text-slate-400 text-xs leading-relaxed italic">"{coach.bio}"</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-500 text-xs italic col-span-2">No individual instructors are currently rostered for public discovery maps.</p>
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={() => setSelectedSport(null)}
                    className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium py-2 rounded-xl transition text-xs"
                  >
                    ← Back to All Programs
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                📢 Broadsheet Announcements
              </h2>
              <div className="space-y-4">
                {announcements.length === 0 ? (
                  <p className="text-slate-500 text-xs italic">No active announcements posted today.</p>
                ) : (
                  announcements.map((bulletin) => (
                    <div key={bulletin.id} className="bg-slate-900/60 border border-slate-800/60 p-4 rounded-xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-200 truncate">{bulletin.title}</h4>
                        <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 rounded text-slate-500 shrink-0">{bulletin.date}</span>
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed">{bulletin.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
