import React, { useEffect, useState } from 'react';
import { fetchPublicAnnouncements } from '../api';

export default function AnnouncementFeed() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPublicAnnouncements()
      .then((data) => {
        if (data.success) {
          setAnnouncements(data.announcements);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-gray-500 animate-pulse">Loading updates...</div>;
  if (error) return <div className="text-red-500">Error loading announcements: {error}</div>;

  return (
    <div className="bg-white rounded-xl shadow p-6 max-w-md w-full">
      <div className="flex items-center justify-between border-b pb-3 mb-4">
        <h2 className="text-lg font-bold text-gray-800 tracking-tight">Broadsheet & Announcements</h2>
        <span className="bg-red-100 text-red-600 text-xs px-2.5 py-0.5 rounded-full font-medium">Live</span>
      </div>

      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
        {announcements.length === 0 ? (
          <p className="text-sm text-gray-500">No active announcements at the moment.</p>
        ) : (
          announcements.map((item) => (
            <div key={item.id} className="border-l-4 border-blue-600 pl-3 py-1 bg-slate-50 rounded-r-lg p-3">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-semibold text-sm text-gray-900">{item.title}</h3>
                <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap ml-2">{item.date}</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">{item.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}