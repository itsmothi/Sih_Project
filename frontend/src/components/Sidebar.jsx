import React from 'react';

const Sidebar = ({ activeCategory, setActiveCategory }) => {
  const categories = [
    { id: 'new', label: 'New' },
    { id: 'investigating', label: 'Investigating' },
    { id: 'attributed', label: 'Attributed' },
    { id: 'closed', label: 'Closed' },
  ];

  return (
    <div className="w-64 flex flex-col gap-8 p-6">
      <div>
        <h3 className="text-[10px] uppercase tracking-wider text-[var(--dash-text-muted)] mb-4 font-semibold">
          Spill Status
        </h3>
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all text-left ${
                activeCategory === cat.id
                  ? 'bg-white text-slate-900'
                  : 'text-[var(--dash-text-muted)] hover:bg-[var(--dash-pill-bg)] hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[10px] uppercase tracking-wider text-[var(--dash-text-muted)] mb-4 font-semibold">
          Quick Links
        </h3>
        <div className="flex flex-col gap-2">
          {['Global Map', 'Analytics', 'Dossiers', 'Settings'].map((link) => (
            <button
              key={link}
              className="px-4 py-2 rounded-full text-sm text-[var(--dash-text-muted)] hover:bg-[var(--dash-pill-bg)] hover:text-white text-left transition-all"
            >
              {link}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
