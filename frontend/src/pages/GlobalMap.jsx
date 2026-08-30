import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, ShieldAlert, Layers } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const GlobalMap = () => {
  const navigate = useNavigate();
  const [spills, setSpills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSpills();
  }, []);

  const fetchSpills = async () => {
    try {
      const res = await axios.get(`${API_BASE}/spills/?status=all`);
      setSpills(res.data);
    } catch (e) {
      console.error('Error fetching global spills', e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'attributed': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'investigating': return 'text-amber-400 bg-amber-500/20 border-amber-500/30';
      case 'closed': return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30';
      default: return 'text-cyan-400 bg-cyan-500/20 border-cyan-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dash p-4 md:p-8 font-sans">
      <div className="glass-panel w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        
        {/* Nav Header */}
        <nav className="h-16 border-b border-[var(--dash-panel-border)] px-8 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white hover:text-white/70 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium text-sm">Back to Dashboard</span>
          </button>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-cyan-400" />
            <span className="text-white font-bold tracking-wider">GLOBAL SPILL MONITORING MAP</span>
          </div>
          <div className="text-xs text-[var(--dash-text-muted)] bg-white/10 px-3 py-1 rounded-full">
            {spills.length} Active Incidents Tracked
          </div>
        </nav>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Map */}
          <div className="flex-1 relative">
            {loading ? (
              <div className="h-full w-full flex items-center justify-center text-white bg-slate-900/50">
                Loading Global Geospatial Data...
              </div>
            ) : (
              <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />
                {spills.map((s) => (
                  <React.Fragment key={s.id}>
                    <Marker position={[s.lat, s.lon]}>
                      <Popup>
                        <div className="text-slate-900 font-sans p-1">
                          <div className="font-bold text-base mb-1">Incident #{s.id}</div>
                          <div className="text-xs text-slate-600 mb-1">
                            <strong>Type:</strong> {s.oil_type}
                          </div>
                          <div className="text-xs text-slate-600 mb-1">
                            <strong>Location:</strong> {s.lat.toFixed(2)}°, {s.lon.toFixed(2)}°
                          </div>
                          <div className="text-xs text-slate-600 mb-1">
                            <strong>Area:</strong> {s.area} km² | <strong>Confidence:</strong> {(s.confidence * 100).toFixed(0)}%
                          </div>
                          <div className="text-xs uppercase font-semibold text-purple-700 mb-2">
                            Status: {s.status}
                          </div>
                          <button
                            onClick={() => navigate(`/spill/${s.id}`)}
                            className="w-full py-1 px-3 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors"
                          >
                            Inspect Incident Dossier &rarr;
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                    <Circle
                      center={[s.lat, s.lon]}
                      radius={(s.area || 10) * 1500}
                      pathOptions={{
                        color: s.status === 'attributed' ? '#ef4444' : s.status === 'closed' ? '#10b981' : '#f59e0b',
                        fillColor: s.status === 'attributed' ? '#ef4444' : s.status === 'closed' ? '#10b981' : '#f59e0b',
                        fillOpacity: 0.25
                      }}
                    />
                  </React.Fragment>
                ))}
              </MapContainer>
            )}
          </div>

          {/* Sidebar Legend / Incident List */}
          <div className="w-80 border-l border-[var(--dash-panel-border)] bg-white/5 p-6 overflow-y-auto flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" /> Tracked Incidents
            </h3>
            
            <div className="space-y-3">
              {spills.map((s) => (
                <div
                  key={s.id}
                  onClick={() => navigate(`/spill/${s.id}`)}
                  className="bg-[var(--dash-panel)] border border-[var(--dash-panel-border)] hover:border-white/30 rounded-xl p-4 cursor-pointer transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-white font-bold text-sm">Incident #{s.id}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-bold ${getStatusColor(s.status)}`}>
                      {s.status}
                    </span>
                  </div>
                  <p className="text-xs text-white/80 font-medium mb-1">{s.oil_type}</p>
                  <div className="flex justify-between text-[11px] text-[var(--dash-text-muted)]">
                    <span>{s.lat.toFixed(2)}°, {s.lon.toFixed(2)}°</span>
                    <span>{s.area} km²</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default GlobalMap;
