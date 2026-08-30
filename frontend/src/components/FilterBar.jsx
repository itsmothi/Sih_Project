import React from 'react';
import { Search, Calendar, MapPin } from 'lucide-react';

const FilterBar = () => {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-8">
      <div className="flex items-center gap-2 bg-[var(--dash-pill-bg)] px-4 py-2 rounded-full text-[var(--dash-text-muted)] text-sm border border-[var(--dash-panel-border)]">
        <MapPin className="w-4 h-4" />
        <select className="bg-transparent outline-none cursor-pointer">
          <option value="">All Regions</option>
          <option value="med">Mediterranean</option>
          <option value="atlantic">North Atlantic</option>
          <option value="pacific">Pacific</option>
        </select>
      </div>

      <div className="flex items-center gap-2 bg-[var(--dash-pill-bg)] px-4 py-2 rounded-full text-[var(--dash-text-muted)] text-sm border border-[var(--dash-panel-border)]">
        <Calendar className="w-4 h-4" />
        <select className="bg-transparent outline-none cursor-pointer">
          <option value="">Last 30 Days</option>
          <option value="7">Last 7 Days</option>
          <option value="year">This Year</option>
        </select>
      </div>

      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dash-text-muted)] w-4 h-4" />
        <input
          type="text"
          placeholder="Search spill ID or location..."
          className="w-full pl-10 pr-4 py-2 rounded-full bg-[var(--dash-pill-bg)] border border-[var(--dash-panel-border)] text-[var(--dash-text-primary)] text-sm outline-none focus:ring-1 focus:ring-white/30 transition-all"
        />
      </div>

      <button className="px-6 py-2 rounded-full bg-white text-slate-900 font-bold text-sm hover:bg-gray-200 transition-all">
        Explore
      </button>
    </div>
  );
};

export default FilterBar;
