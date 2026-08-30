import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Download, ShieldCheck, Eye, Search } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const Reports = () => {
  const navigate = useNavigate();
  const [spills, setSpills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchSpills();
  }, []);

  const fetchSpills = async () => {
    try {
      const res = await axios.get(`${API_BASE}/spills/?status=all`);
      setSpills(res.data);
    } catch (e) {
      console.error('Error fetching reports', e);
    } finally {
      setLoading(false);
    }
  };

  const downloadDossier = (spillId) => {
    window.open(`${API_BASE}/suspects/${spillId}/dossier`, '_blank');
  };

  const filteredSpills = spills.filter(s => 
    s.id.toString().includes(search) || 
    s.oil_type.toLowerCase().includes(search.toLowerCase()) ||
    s.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-dash p-4 md:p-8 font-sans">
      <div className="glass-panel w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        
        {/* Header */}
        <nav className="h-16 border-b border-[var(--dash-panel-border)] px-8 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white hover:text-white/70 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium text-sm">Back to Dashboard</span>
          </button>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-bold tracking-wider">MARITIME EVIDENCE DOSSIER ARCHIVE</span>
          </div>
          <span className="text-xs text-[var(--dash-text-muted)]">Official Legal Reports</span>
        </nav>

        {/* Content */}
        <main className="flex-1 p-8 overflow-y-auto space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">Generated Evidence Dossiers</h1>
              <p className="text-sm text-[var(--dash-text-muted)]">
                Automated legal dossiers including satellite masks, ocean drift models, and suspect rankings.
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-white/40 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search dossiers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/10 border border-white/10 text-white placeholder-white/40 text-sm rounded-full pl-9 pr-4 py-2 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Dossiers Registry Table */}
          <div className="bg-white/5 border border-[var(--dash-panel-border)] rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-white/60">Loading Evidence Dossiers...</div>
            ) : filteredSpills.length === 0 ? (
              <div className="p-8 text-center text-white/60">No matching dossiers found.</div>
            ) : (
              <table className="w-full text-left text-sm text-white">
                <thead className="bg-white/5 border-b border-[var(--dash-panel-border)] text-xs text-[var(--dash-text-muted)] uppercase tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Dossier ID</th>
                    <th className="py-4 px-6">Oil Classification</th>
                    <th className="py-4 px-6">Coordinates</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredSpills.map((s) => (
                    <tr key={s.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6 font-bold flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-purple-400" />
                        DOS-2026-00{s.id}
                      </td>
                      <td className="py-4 px-6">{s.oil_type}</td>
                      <td className="py-4 px-6 text-xs text-[var(--dash-text-muted)]">
                        {s.lat.toFixed(4)}°, {s.lon.toFixed(4)}°
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-[10px] px-2 py-1 rounded-full uppercase font-bold border ${
                          s.status === 'attributed' ? 'text-red-300 bg-red-500/20 border-red-500/30' :
                          s.status === 'closed' ? 'text-emerald-300 bg-emerald-500/20 border-emerald-500/30' :
                          'text-amber-300 bg-amber-500/20 border-amber-500/30'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => navigate(`/spill/${s.id}`)}
                          className="px-3 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <button
                          onClick={() => downloadDossier(s.id)}
                          className="px-3 py-1.5 rounded-full bg-white text-slate-900 hover:bg-gray-200 text-xs font-bold inline-flex items-center gap-1 transition-all"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </main>
      </div>
    </div>
  );
};

export default Reports;
