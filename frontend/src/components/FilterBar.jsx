import React from 'react';
import { Search, Calendar, MapPin, Droplets, RotateCcw } from 'lucide-react';

const FilterBar = ({
  searchQuery,
  setSearchQuery,
  regionFilter,
  setRegionFilter,
  oilTypeFilter,
  setOilTypeFilter,
  onReset
}) => {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-8">
      
      {/* Region Dropdown Filter */}
      <div className="flex items-center gap-2 bg-[var(--dash-pill-bg)] px-4 py-2 rounded-full text-[var(--dash-text-muted)] text-sm border border-[var(--dash-panel-border)] hover:border-white/20 transition-all">
        <MapPin className="w-4 h-4 text-cyan-400" />
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="bg-transparent text-white outline-none cursor-pointer text-sm"
        >
          <option value="all" className="bg-slate-900 text-white">All Regions</option>
          <option value="gulf" className="bg-slate-900 text-white">Gulf of Mexico</option>
          <option value="mauritius" className="bg-slate-900 text-white">Mauritius (Indian Ocean)</option>
          <option value="malacca" className="bg-slate-900 text-white">Strait of Malacca</option>
          <option value="northsea" className="bg-slate-900 text-white">North Sea</option>
          <option value="peru" className="bg-slate-900 text-white">Peruvian Coast</option>
        </select>
      </div>

      {/* Oil Type Dropdown Filter */}
      <div className="flex items-center gap-2 bg-[var(--dash-pill-bg)] px-4 py-2 rounded-full text-[var(--dash-text-muted)] text-sm border border-[var(--dash-panel-border)] hover:border-white/20 transition-all">
        <Droplets className="w-4 h-4 text-purple-400" />
        <select
          value={oilTypeFilter}
          onChange={(e) => setOilTypeFilter(e.target.value)}
          className="bg-transparent text-white outline-none cursor-pointer text-sm"
        >
          <option value="all" className="bg-slate-900 text-white">All Oil Types</option>
          <option value="Heavy Crude Oil" className="bg-slate-900 text-white">Heavy Crude Oil</option>
          <option value="Heavy Fuel Oil (VLSFO)" className="bg-slate-900 text-white">Heavy Fuel Oil (VLSFO)</option>
          <option value="Sludge & Bilge Washout" className="bg-slate-900 text-white">Sludge & Bilge Washout</option>
          <option value="Light Crude Sheen" className="bg-slate-900 text-white">Light Crude Sheen</option>
          <option value="Medium Crude Oil" className="bg-slate-900 text-white">Medium Crude Oil</option>
        </select>
      </div>

      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dash-text-muted)] w-4 h-4" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search incident ID, oil type, status, coords..."
          className="w-full pl-10 pr-4 py-2 rounded-full bg-[var(--dash-pill-bg)] border border-[var(--dash-panel-border)] text-[var(--dash-text-primary)] text-sm outline-none focus:ring-1 focus:ring-white/30 transition-all"
        />
      </div>

      {/* Reset Filters Button */}
      {(searchQuery || regionFilter !== 'all' || oilTypeFilter !== 'all') && (
        <button
          onClick={onReset}
          className="px-4 py-2 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-all flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Clear Filters
        </button>
      )}

    </div>
  );
};

export default FilterBar;
