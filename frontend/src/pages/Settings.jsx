import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings as SettingsIcon, Sliders, Server, Save, CheckCircle2 } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [intensity, setIntensity] = useState(0.3);
  const [minArea, setMinArea] = useState(500);
  const [weightProx, setWeightProx] = useState(0.35);
  const [weightGap, setWeightGap] = useState(0.30);
  const [weightTime, setWeightTime] = useState(0.20);
  const [weightAnom, setWeightAnom] = useState(0.15);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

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
            <SettingsIcon className="w-5 h-5 text-cyan-400" />
            <span className="text-white font-bold tracking-wider">SYSTEM CONFIGURATION & MODEL PARAMETERS</span>
          </div>
          <span className="text-xs text-[var(--dash-text-muted)]">Engine v1.0.0</span>
        </nav>

        {/* Content */}
        <main className="flex-1 p-8 overflow-y-auto space-y-8">
          
          {saved && (
            <div className="flex items-center gap-2 p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl text-emerald-300 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5" />
              <span>System configuration and scoring weights updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
            
            {/* Detection Settings */}
            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-purple-400" /> SAR Detection Parameters
              </h3>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-white mb-2">
                    <label>SAR Backscatter Intensity Threshold</label>
                    <span className="font-mono text-cyan-400 font-bold">{intensity}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="0.9"
                    step="0.05"
                    value={intensity}
                    onChange={(e) => setIntensity(parseFloat(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                  <p className="text-xs text-[var(--dash-text-muted)] mt-1">
                    Lower threshold isolates darker oil slicks; higher threshold increases sensitivity to look-alikes.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-sm text-white mb-2">
                    <label>Minimum Slick Surface Area ({minArea} pixels)</label>
                    <span className="font-mono text-cyan-400 font-bold">{minArea} px</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="2000"
                    step="100"
                    value={minArea}
                    onChange={(e) => setMinArea(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                  <p className="text-xs text-[var(--dash-text-muted)] mt-1">
                    Filters out minor wave artifacts and small vessel wakes.
                  </p>
                </div>
              </div>
            </div>

            {/* Suspect Scoring Weights */}
            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-400" /> Suspect Attribution Scoring Weights
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider block mb-1">Proximity Weight ($w_1$)</label>
                  <input
                    type="number" step="0.05" min="0" max="1"
                    value={weightProx}
                    onChange={(e) => setWeightProx(parseFloat(e.target.value))}
                    className="w-full bg-white/10 border border-white/10 text-white rounded-xl px-4 py-2 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider block mb-1">AIS Gap Weight ($w_2$)</label>
                  <input
                    type="number" step="0.05" min="0" max="1"
                    value={weightGap}
                    onChange={(e) => setWeightGap(parseFloat(e.target.value))}
                    className="w-full bg-white/10 border border-white/10 text-white rounded-xl px-4 py-2 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider block mb-1">Timing Window Weight ($w_3$)</label>
                  <input
                    type="number" step="0.05" min="0" max="1"
                    value={weightTime}
                    onChange={(e) => setWeightTime(parseFloat(e.target.value))}
                    className="w-full bg-white/10 border border-white/10 text-white rounded-xl px-4 py-2 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[var(--dash-text-muted)] uppercase tracking-wider block mb-1">Behavior Anomaly Weight ($w_4$)</label>
                  <input
                    type="number" step="0.05" min="0" max="1"
                    value={weightAnom}
                    onChange={(e) => setWeightAnom(parseFloat(e.target.value))}
                    className="w-full bg-white/10 border border-white/10 text-white rounded-xl px-4 py-2 text-sm focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* External API Integration Status */}
            <div className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Server className="w-5 h-5 text-emerald-400" /> Data Provider Telemetry
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                  <span className="text-white font-medium">Copernicus Sentinel-1</span>
                  <span className="text-emerald-400 font-bold">CONNECTED</span>
                </div>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                  <span className="text-white font-medium">AISstream WebSocket</span>
                  <span className="text-emerald-400 font-bold">STREAMING</span>
                </div>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                  <span className="text-white font-medium">Open-Meteo Wind API</span>
                  <span className="text-emerald-400 font-bold">ACTIVE</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-white text-slate-900 font-bold text-sm hover:bg-gray-200 transition-all flex items-center gap-2 shadow-lg"
            >
              <Save className="w-4 h-4" /> Save System Settings
            </button>

          </form>

        </main>
      </div>
    </div>
  );
};

export default Settings;
