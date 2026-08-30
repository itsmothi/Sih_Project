import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SatelliteFeed = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-dash p-4 md:p-8 font-sans">
      <div className="glass-panel w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <nav className="h-16 border-b border-[var(--dash-panel-border)] px-8 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white hover:text-white/70 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <span className="text-white font-bold">SATELLITE FEED</span>
        </nav>
        <main className="flex-1 p-8 flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Live Satellite Feed</h1>
          <p className="text-[var(--dash-text-muted)] max-w-md">
            This page will integrate with the Copernicus Process API to show real-time SAR imagery.
          </p>
          <div className="mt-8 w-full max-w-4xl h-64 bg-white/5 rounded-2xl border border-dashed border-[var(--dash-panel-border)] flex items-center justify-center">
            <span className="text-[var(--dash-text-muted)] italic">Map integration coming soon...</span>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SatelliteFeed;
