import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import FilterBar from '../components/FilterBar';
import SpillCard from '../components/SpillCard';
import { LogOut, Bell, Search } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('new');
  const [spills, setSpills] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const handleSpillDetail = (id) => {
    navigate(`/spill/${id}`);
  };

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
              <div className="hidden md:flex items-center gap-6 text-[13px] text-[var(--dash-text-muted)]">
                <a href="#" className="hover:text-white transition-colors">Dashboard</a>
                <a href="#" className="hover:text-white transition-colors">Satellite Feed</a>
                <a href="#" className="hover:text-white transition-colors">Vessel Tracking</a>
                <a href="#" className="hover:text-white transition-colors">Reports</a>
              </div>

              <div className="flex items-center gap-4 pl-6 border-l border-[var(--dash-panel-border)]">
                <button className="text-[var(--dash-text-muted)] hover:text-white transition-colors relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-slate-900" />
                </button>
                <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
                    JD
                  </div>
                  <span className="text-sm text-white hidden sm:inline">John Doe</span>
                </div>
                <button className="text-[var(--dash-text-muted)] hover:text-white transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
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

                <FilterBar />

                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-slate-800/50 animate-pulse rounded-2xl h-64" />
                    ))}
                  </div>
                ) : spills.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-white/50 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                      <Search className="w-8 h-8" />
                    </div>
                    <p>No incidents found in this category.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {spills.map((spill) => (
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
