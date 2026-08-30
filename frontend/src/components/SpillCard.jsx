import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

const SpillCard = ({ spill, onDetail }) => {
  return (
    <div className="bg-[var(--dash-panel)] border border-[var(--dash-panel-border)] rounded-2xl p-4 hover:border-white/20 transition-all cursor-pointer group" onClick={() => onDetail(spill.id)}>
      <div className="aspect-video bg-slate-800 rounded-xl mb-4 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute top-3 right-3 bg-white text-slate-900 px-2 py-1 rounded-full text-xs font-bold">
          {spill.confidence.toFixed(2)}
        </div>
        {/* Mock image placeholder */}
        <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs italic">
          SAR Imagery Preview
        </div>
      </div>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-white font-semibold">Incident #OS-{spill.id}</h3>
        <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
          {spill.status}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs text-[var(--dash-text-muted)] mb-4">
        <MapPin className="w-3 h-3" />
        <span className="truncate">{spill.lat.toFixed(4)}° N, {spill.lon.toFixed(4)}° W</span>
        <span className="mx-1">•</span>
        <span>{new Date(spill.time).toLocaleDateString()}</span>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 py-2 rounded-full bg-white text-slate-900 text-xs font-bold hover:bg-gray-200 transition-all">
          View Dossier
        </button>
        <button className="px-3 py-2 rounded-full border border-white/10 text-white text-xs hover:bg-white/10 transition-all">
          Details
        </button>
      </div>
    </div>
  );
};

export default SpillCard;
