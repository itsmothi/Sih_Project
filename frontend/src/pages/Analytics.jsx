import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, TrendingUp, AlertTriangle, ShieldCheck, FileCheck2, Droplets } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const Analytics = () => {
  const navigate = useNavigate();
  const [spills, setSpills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const res = await axios.get(`${API_BASE}/spills/?status=all`);
      setSpills(res.data);
    } catch (e) {
      console.error('Error fetching spills for analytics', e);
    } finally {
      setLoading(false);
    }
  };

  const totalArea = spills.reduce((acc, s) => acc + (s.area || 0), 0);
  const attributedCount = spills.filter(s => s.status === 'attributed' || s.status === 'closed').length;
  const avgConfidence = spills.length ? (spills.reduce((acc, s) => acc + s.confidence, 0) / spills.length * 100) : 0;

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
            <BarChart3 className="w-5 h-5 text-purple-400" />
            <span className="text-white font-bold tracking-wider">MARITIME INTELLIGENCE & ANALYTICS</span>
          </div>
          <span className="text-xs text-[var(--dash-text-muted)]">Real-Time SAR & AIS Telemetry</span>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-y-auto space-y-8">
          
          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider font-semibold">Total Spills Detected</span>
                <Droplets className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{loading ? '...' : spills.length}</div>
              <p className="text-xs text-cyan-400/80 flex items-center gap-1 font-medium">
                <TrendingUp className="w-3 h-3" /> Global Satellite Coverage Active
              </p>
            </div>

            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider font-semibold">Total Spill Area</span>
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{loading ? '...' : totalArea.toFixed(1)} <span className="text-sm font-normal text-[var(--dash-text-muted)]">km²</span></div>
              <p className="text-xs text-amber-400/80 font-medium">Affected Ocean Surface</p>
            </div>

            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider font-semibold">Attribution Rate</span>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{loading ? '...' : spills.length ? Math.round((attributedCount / spills.length) * 100) : 0}%</div>
              <p className="text-xs text-emerald-400/80 font-medium">{attributedCount} of {spills.length} Cases Attributed/Closed</p>
            </div>

            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider font-semibold">Avg Detection Confidence</span>
                <FileCheck2 className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{loading ? '...' : avgConfidence.toFixed(1)}%</div>
              <p className="text-xs text-purple-400/80 font-medium">Sentinel-1 C-band SAR Match</p>
            </div>
          </div>

          {/* Breakdown Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Status Distribution */}
            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold text-white mb-2">Incidents by Investigation Status</h3>
              <div className="space-y-4">
                {[
                  { label: 'Attributed & Identified', count: spills.filter(s => s.status === 'attributed').length, color: 'bg-red-500' },
                  { label: 'Under Active Investigation', count: spills.filter(s => s.status === 'investigating').length, color: 'bg-amber-500' },
                  { label: 'Newly Reported Alerts', count: spills.filter(s => s.status === 'new').length, color: 'bg-cyan-500' },
                  { label: 'Resolved / Closed', count: spills.filter(s => s.status === 'closed').length, color: 'bg-emerald-500' },
                ].map((item, i) => {
                  const pct = spills.length ? Math.round((item.count / spills.length) * 100) : 0;
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs text-white">
                        <span>{item.label}</span>
                        <span className="font-bold">{item.count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Regional Hotspots */}
            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold text-white mb-2">High-Risk Regional Hotspots</h3>
              <div className="space-y-3">
                {[
                  { region: 'Gulf of Mexico (Deepwater Field)', risk: 'High Risk', count: '1 Major Incident (142.8 km²)' },
                  { region: 'Strait of Malacca Transit Route', risk: 'Critical Risk', count: '1 Dark Vessel Discharge (22.4 km²)' },
                  { region: 'Pointe dEsny (Mauritius Coast)', risk: 'Attributed', count: '1 Bulk Carrier Discharge (34.5 km²)' },
                  { region: 'North Sea (Forties Sector)', risk: 'Moderate Risk', count: '1 Sheen Alert (12.1 km²)' },
                  { region: 'Peruvian Coast (Ventanilla Sector)', risk: 'Under Audit', count: '1 Tanker Discharge (18.7 km²)' },
                ].map((loc, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <p className="text-sm font-semibold text-white">{loc.region}</p>
                      <p className="text-xs text-[var(--dash-text-muted)]">{loc.count}</p>
                    </div>
                    <span className="text-[10px] px-2 py-1 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                      {loc.risk}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
};

export default Analytics;
