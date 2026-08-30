import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import FilterBar from '../components/FilterBar';
import SpillCard from '../components/SpillCard';
import { Search } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [spills, setSpills] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter Bar States
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [oilTypeFilter, setOilTypeFilter] = useState('all');

  useEffect(() => {
    fetchSpills();
  }, [activeCategory]);

  const fetchSpills = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/spills/?status=${activeCategory}`);
      setSpills(response.data);
    } catch (error) {
      console.error("Error fetching spills:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setOilTypeFilter('all');
  };

  const handleSpillDetail = (id) => {
    navigate(`/spill/${id}`);
  };

  const filteredSpills = spills.filter((s) => {
    // 1. Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchId = s.id.toString().includes(q);
      const matchType = (s.oil_type || '').toLowerCase().includes(q);
      const matchStatus = (s.status || '').toLowerCase().includes(q);
      const matchCoords = `${s.lat},${s.lon}`.includes(q);
      if (!matchId && !matchType && !matchStatus && !matchCoords) {
        return false;
      }
    }

    // 2. Region Filter
    if (regionFilter !== 'all') {
      if (regionFilter === 'gulf' && !(s.lat >= 20 && s.lat <= 32 && s.lon >= -98 && s.lon <= -80)) return false;
      if (regionFilter === 'mauritius' && !(s.lat >= -25 && s.lat <= -15 && s.lon >= 50 && s.lon <= 65)) return false;
      if (regionFilter === 'malacca' && !(s.lat >= 1 && s.lat <= 6 && s.lon >= 99 && s.lon <= 106)) return false;
      if (regionFilter === 'northsea' && !(s.lat >= 50 && s.lat <= 62 && s.lon >= 0 && s.lon <= 10)) return false;
      if (regionFilter === 'peru' && !(s.lat >= -16 && s.lat <= -8 && s.lon >= -85 && s.lon <= -70)) return false;
    }

    // 3. Oil Type Filter
    if (oilTypeFilter !== 'all') {
      if (s.oil_type !== oilTypeFilter) return false;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-dash p-4 md:p-8 flex items-center justify-center font-sans">
      <div className="glass-panel w-full max-w-7xl h-[90vh] flex overflow-hidden shadow-2xl">

        <Sidebar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />

        <div className="flex-1 flex flex-col overflow-hidden bg-white/5">

          <nav className="h-16 border-b border-[var(--dash-panel-border)] px-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 bg-slate-900 rounded-full" />
              </div>
              <span className="text-white font-bold tracking-tight">OIL SPILL DETECTIVE</span>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-6 text-[13px] text-[var(--dash-text-muted)]">
                <button onClick={() => navigate('/dashboard')} className="hover:text-white transition-colors text-white font-medium">Dashboard</button>
                <button onClick={() => navigate('/global-map')} className="hover:text-white transition-colors">Global Map</button>
                <button onClick={() => navigate('/analytics')} className="hover:text-white transition-colors">Analytics</button>
                <button onClick={() => navigate('/reports')} className="hover:text-white transition-colors">Reports</button>
              </div>
            </div>
            </nav>

            <main className="flex-1 overflow-y-auto p-8">
              <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                  <h1 className="text-4xl font-bold text-white mb-2">
                    Spill <span className="text-[var(--dash-text-muted)] font-normal">Catalog</span>
                  </h1>
                  <p className="text-[var(--dash-text-muted)]">Monitoring active oil spill incidents across global waters.</p>
                </div>

                <FilterBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  regionFilter={regionFilter}
                  setRegionFilter={setRegionFilter}
                  oilTypeFilter={oilTypeFilter}
                  setOilTypeFilter={setOilTypeFilter}
                  onReset={resetFilters}
                />

                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-slate-800/50 animate-pulse rounded-2xl h-64" />
                    ))}
                  </div>
                ) : filteredSpills.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-white/50 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                      <Search className="w-8 h-8" />
                    </div>
                    <p>No incidents match the active filter criteria.</p>
                    <button
                      onClick={resetFilters}
                      className="text-xs px-4 py-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-all font-semibold"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSpills.map((spill) => (
                      <SpillCard
                        key={spill.id}
                        spill={spill}
                        onDetail={handleSpillDetail}
                      />
                    ))}
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    
  );
};

export default Dashboard;
