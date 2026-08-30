import React from 'react';

const SuspectRankCard = ({ suspect }) => {
  return (
    <div className="bg-[var(--dash-panel)] border border-[var(--dash-panel-border)] rounded-2xl p-4 flex items-center gap-4 hover:border-white/20 transition-all">
      <div className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center font-bold text-lg">
        {suspect.rank}
      </div>
      <div className="flex-1">
        <h4 className="text-white font-semibold">{suspect.vessel_name || 'Unknown Vessel'}</h4>
        <div className="flex gap-2 mt-1">
          {suspect.evidence.split(';').map((ev, i) => (
            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 border border-white/10">
              {ev}
            </span>
          ))}
        </div>
      </div>
      <div className="text-right">
        <div className="text-white font-bold text-xl">{(suspect.total_score * 100).toFixed(0)}%</div>
        <div className="text-[10px] text-[var(--dash-text-muted)] uppercase">Score</div>
      </div>
    </div>
  );
};

export default SuspectRankCard;
