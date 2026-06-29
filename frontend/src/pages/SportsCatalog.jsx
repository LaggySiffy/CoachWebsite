// src/pages/SportsCatalog.jsx
import React, { useEffect, useState } from 'react';
import { fetchPublicSports } from '../api';

// Simple mapping utility for sports styling based on backend iconType values
const renderSportEmoji = (iconType) => {
  switch (iconType) {
    case 'basketball': return '🏀';
    case 'bjj': return '🥋';
    case 'striking': return '🥊';
    default: return '💪';
  }
};

export default function SportsCatalog() {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPublicSports()
      .then((data) => {
        if (data.success) {
          setSports(data.sports);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-10 font-medium text-gray-500">Loading disciplines...</div>;
  if (error) return <div className="text-center py-10 text-red-500">Failed to load platform catalog: {error}</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header section */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Available Training Programs</h1>
          <p className="mt-3 max-w-2xl mx-auto text-sm text-gray-500 sm:mt-4">
            Explore premium training modules across our branches. Register today to activate your check-in portal matrix.
          </p>
        </div>

        {/* Dynamic Cards Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {sports.map((sport) => (
            <div key={sport.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 hover:shadow-md">
              <div>
                {/* Header Context */}
                <div className="flex items-center space-x-3 mb-4">
                  <span className="text-3xl p-2 bg-slate-100 rounded-xl" role="img" aria-label={sport.name}>
                    {renderSportEmoji(sport.iconType)}
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">{sport.name}</h2>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {sport.schedule}
                    </span>
                  </div>
                </div>

                {/* Core Description */}
                <p className="text-xs text-gray-600 leading-relaxed mb-6">
                  {sport.description}
                </p>

                {/* Nested Coaches Mapping */}
                {sport.coaches && sport.coaches.length > 0 && (
                  <div className="border-t pt-4 mb-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Lead Staff Matrix</h3>
                    <div className="space-y-3">
                      {sport.coaches.map((coach) => (
                        <div key={coach.id} className="text-xs bg-slate-50 p-2 rounded-lg">
                          <p className="font-semibold text-gray-800">
                            {coach.first_name} {coach.last_name}
                          </p>
                          <p className="text-gray-500 text-[11px] leading-tight mt-0.5">
                            {coach.bio}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button className="w-full mt-4 bg-gray-900 text-white font-medium text-xs py-2.5 px-4 rounded-xl hover:bg-gray-800 transition-colors">
                View Class Schedule & Booking
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}