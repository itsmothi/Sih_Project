import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, FileText, AlertTriangle } from 'lucide-react';
import MapView from '../components/MapView';
import SuspectRankCard from '../components/SuspectRankCard';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const SpillDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [spill, setSpill] = useState(null);
  const [estimate, setEstimate] = useState(null);
  const [vessels, setVessels] = useState([]);
  const [suspects, setSuspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    fetchSpillData();
  }, [id]);

  const fetchSpillData = async () => {
    setLoading(true);
    try {
      const spillRes = await axios.get(`${API_BASE}/spills/${id}`);
      const spillData = spillRes.data;
      setSpill(spillData);

      try {
        const driftRes = await axios.get(`${API_BASE}/drift/${id}/estimate`);
        setEstimate(driftRes.data);
      } catch (e) {
        console.log("No drift estimate yet.");
      }

      try {
        const suspectRes = await axios.get(`${API_BASE}/suspects/${id}`);
        setSuspects(suspectRes.data);
      } catch (e) {
        console.log("No suspects calculated yet.");
      }

      fetchVessels(spillData.lat, spillData.lon);

    } catch (error) {
      console.error("Error fetching spill details:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVessels = async (spillLat, spillLon) => {
    try {
      const res = await axios.get(`${API_BASE}/ais/vessels`);
      const baseLat = spillLat || 42.36;
      const baseLon = spillLon || -71.05;
      const mapped = res.data.map((v, i) => ({
        ...v,
        lat: baseLat + ((i % 3 - 1) * 0.025) + (i * 0.008),
        lon: baseLon + ((Math.floor(i / 3) - 1) * 0.03) - (i * 0.006)
      }));
      setVessels(mapped);
    } catch (error) {
      console.error("Error fetching vessels:", error);
    }
  };

  const runSimulation = async () => {
    setSimulating(true);
    try {
      const res = await axios.post(`${API_BASE}/drift/${id}/simulate`);
      setEstimate(res.data);

      // After simulation, we can calculate suspect scores
      const scoreRes = await axios.post(`${API_BASE}/suspects/${id}/rank`);
      setSuspects(scoreRes.data.rankings);
    } catch (error) {
      console.error("Simulation failed:", error);
    } finally {
      setSimulating(false);
    }
  };

  const generateDossier = async () => {
    try {
      window.open(`${API_BASE}/suspects/${id}/dossier`, '_blank');
    } catch (error) {
      console.error("Dossier generation failed:", error);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Loading...</div>;
  if (!spill) return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Spill not found.</div>;

  return (
    <div className="min-h-screen bg-gradient-dash p-4 md:p-8 font-sans">
      <div className="glass-panel w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">

        <nav className="h-16 border-b border-[var(--dash-panel-border)] px-8 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white hover:text-white/70 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Catalog</span>
          </button>
          <div className="flex items-center gap-4">
            <button
              onClick={generateDossier}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-slate-900 text-sm font-bold hover:bg-gray-200 transition-all"
            >
              <FileText className="w-4 h-4" />
              Generate Dossier
            </button>
          </div>
        </nav>

        <div className="flex-1 flex overflow-hidden">
          {/* Left: Analysis Panel */}
          <div className="w-1/3 border-r border-[var(--dash-panel-border)] p-6 overflow-y-auto bg-white/5">
            <h2 className="text-2xl font-bold text-white mb-6">Incident Analysis</h2>

            <div className="space-y-6">
              <section>
                <h3 className="text-xs uppercase tracking-wider text-[var(--dash-text-muted)] mb-3 font-semibold">Detection Data</h3>
                <div className="bg-[var(--dash-pill-bg)] p-4 rounded-2xl border border-[var(--dash-panel-border)] space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--dash-text-muted)]">Location:</span>
                    <span className="text-white">{spill.lat.toFixed(4)}°, {spill.lon.toFixed(4)}°</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--dash-text-muted)]">Confidence:</span>
                    <span className="text-white font-bold">{ (spill.confidence * 100).toFixed(1) }%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--dash-text-muted)]">Area:</span>
                    <span className="text-white">{spill.area?.toFixed(2) || 'N/A'} km²</span>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-xs uppercase tracking-wider text-[var(--dash-text-muted)] mb-3 font-semibold">Drift Simulation</h3>
                <div className="bg-[var(--dash-pill-bg)] p-4 rounded-2xl border border-[var(--dash-panel-border)] space-y-4">
                  {!estimate ? (
                    <div className="text-center py-4">
                      <p className="text-sm text-[var(--dash-text-muted)] mb-4">No origin analysis performed yet.</p>
                      <button
                        onClick={runSimulation}
                        disabled={simulating}
                        className="w-full py-2 rounded-full bg-white text-slate-900 text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-all disabled:opacity-50"
                      >
                        <Play className="w-4 h-4" />
                        {simulating ? 'Simulating...' : 'Run Backward Drift'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[var(--dash-text-muted)]">Est. Origin:</span>
                        <span className="text-white">{estimate.origin_lat.toFixed(4)}°, {estimate.origin_lon.toFixed(4)}°</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[var(--dash-text-muted)]">Search Radius:</span>
                        <span className="text-white">{estimate.radius_km} km</span>
                      </div>
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 text-xs">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Probabilistic zone based on wind/currents.</span>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              <section>
                <h3 className="text-xs uppercase tracking-wider text-[var(--dash-text-muted)] mb-3 font-semibold">Suspect Ranking</h3>
                <div className="space-y-3">
                  {suspects.length === 0 ? (
                    <div className="bg-[var(--dash-pill-bg)] p-4 rounded-2xl border border-[var(--dash-panel-border)] text-center py-8">
                      <p className="text-sm text-[var(--dash-text-muted)]">Vessel analysis will appear here after simulation.</p>
                    </div>
                  ) : (
                    suspects.map((s) => (
                      <SuspectRankCard key={s.vessel_id} suspect={s} />
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* Right: Map View */}
          <div className="flex-1 p-6">
            <MapView spill={spill} estimate={estimate} vessels={vessels} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpillDetail;
