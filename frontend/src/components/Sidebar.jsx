import React from 'react';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ activeCategory, setActiveCategory }) => {
  const navigate = useNavigate();

  const categories = [
    { id: 'all', label: 'All Incidents' },
    { id: 'new', label: 'New' },
    { id: 'investigating', label: 'Investigating' },
    { id: 'attributed', label: 'Attributed' },
    { id: 'closed', label: 'Closed' },
  ];

  const quickLinks = [
    { label: 'Global Map', route: '/global-map' },
    { label: 'Analytics', route: '/analytics' },
    { label: 'Dossiers', route: '/dossiers' },
    { label: 'Settings', route: '/settings' },
    { label: 'How It Works', route: '/how-it-works' },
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
          {quickLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => navigate(link.route)}
              className="px-4 py-2 rounded-full text-sm text-[var(--dash-text-muted)] hover:bg-[var(--dash-pill-bg)] hover:text-white text-left transition-all"
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
