import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  HelpCircle, 
  Eye, 
  Compass, 
  Radio, 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  Sliders, 
  Globe, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

const HowItWorks = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('workflow');

  const steps = [
    {
      num: '01',
      title: 'Satellite Ingestion & SAR Detection',
      icon: Eye,
      color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
      desc: 'Ingests Sentinel-1 C-band Synthetic Aperture Radar (SAR) satellite imagery. Oil dampens ocean capillary waves, producing dark backscatter patches.',
      details: [
        'OpenCV intensity thresholding isolates low-backscatter dark slicks.',
        'Morphological opening/closing removes radar speckle noise.',
        'GeoTIFF spatial affine transforms convert pixel coordinates into precise Lat/Lon centroids.',
        'Calculates confidence scores based on surface backscatter contrast.'
      ]
    },
    {
      num: '02',
      title: 'Backward Ocean Drift Simulation',
      icon: Compass,
      color: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
      desc: 'Simulates ocean currents and wind vectors backward in time to estimate when and where the oil spill originated.',
      details: [
        'Combines surface current velocity field V_current with wind drag factor (alpha ≈ 0.03 * V_wind) using Open-Meteo telemetry.',
        'Iteratively steps backward from detection timestamp T_detection to T_origin.',
        'Generates a probabilistic geographic origin circle (ellipse radius).'
      ]
    },
    {
      num: '03',
      title: 'AIS Gap Analysis & Dark Vessel Detection',
      icon: Radio,
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
      desc: 'Cross-references real-time/historical AIS ship positions with SAR bright returns to detect suspicious ships and illegal AIS blackouts.',
      details: [
        'Streams AIS position reports via AISstream.io WebSockets into database.',
        'Scans vessel track histories for broadcast gaps (>2 hours blackout).',
        'Cross-checks SAR bright return ship blobs against active AIS broadcasts; unmatched ship blobs are flagged as Dark Vessels.'
      ]
    },
    {
      num: '04',
      title: 'Weighted Suspect Scoring & Attribution',
      icon: ShieldAlert,
      color: 'text-red-400 border-red-500/30 bg-red-500/10',
      desc: 'Computes a multi-factor Bayesian suspect score for every vessel in the vicinity during the estimated discharge window.',
      details: [
        'Proximity Score (P_prox): Proximity to calculated origin zone.',
        'Timing Score (T_time): Vessel presence during estimated spill timeframe.',
        'AIS Gap Score (G_gap): Disabling of tracking transponders near origin.',
        'Behavior Anomaly (B_beh): Sudden speed drops or loitering patterns.'
      ]
    },
    {
      num: '05',
      title: 'Legal Evidence Dossier Generation',
      icon: FileText,
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      desc: 'Compiles detection metadata, drift contours, vessel rankings, and AIS gap logs into an official legal PDF evidence report.',
      details: [
        'One-click PDF generation for maritime authorities and court proceedings.',
        'Includes high-resolution map snapshots and suspect evidence breakdown.',
        'Stored securely in the Dossiers Archive.'
      ]
    }
  ];

  const guide = [
    {
      title: '1. Navigating the Spill Catalog',
      desc: 'From the Dashboard, view active oil spill incidents across global waters. Filter incidents by status: All Incidents, New, Investigating, Attributed, or Closed.'
    },
    {
      title: '2. Inspecting Incident Details & Interactive Map',
      desc: 'Click "View Dossier" or "Details" on any spill card to open the Incident Analysis panel. View detection confidence, surface area (km²), and real-time Leaflet map.'
    },
    {
      title: '3. Running Drift Simulation & Scoring',
      desc: 'Inside Incident Analysis, click "Run Backward Drift". The system calculates the origin zone and ranks suspect vessels with confidence percentage and key evidence.'
    },
    {
      title: '4. Exporting Legal PDF Dossier',
      desc: 'Click "Generate Dossier" at the top right of the Incident page to compile and download an official PDF report for maritime legal action.'
    },
    {
      title: '5. Using Global Map & Analytics',
      desc: 'Access the Quick Links on the sidebar to view all global incidents on a world map, inspect maritime telemetry analytics, or tune detection thresholds in Settings.'
    }
  ];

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
            <HelpCircle className="w-5 h-5 text-cyan-400" />
            <span className="text-white font-bold tracking-wider">HOW IT WORKS & USER GUIDE</span>
          </div>
          <div className="flex bg-white/10 p-1 rounded-full text-xs">
            <button
              onClick={() => setActiveTab('workflow')}
              className={`px-4 py-1 rounded-full font-semibold transition-all ${
                activeTab === 'workflow' ? 'bg-white text-slate-900 shadow' : 'text-white/70 hover:text-white'
              }`}
            >
              System Architecture
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`px-4 py-1 rounded-full font-semibold transition-all ${
                activeTab === 'guide' ? 'bg-white text-slate-900 shadow' : 'text-white/70 hover:text-white'
              }`}
            >
              User Guide
            </button>
          </div>
        </nav>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto space-y-8">
          
          {/* Banner */}
          <div className="bg-gradient-to-r from-purple-900/40 via-cyan-900/30 to-slate-900/50 border border-white/10 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" /> AI-Powered Maritime Surveillance
              </div>
              <h1 className="text-2xl font-bold text-white mb-1">Oil Spill Detective Architecture & Guide</h1>
              <p className="text-sm text-[var(--dash-text-muted)] max-w-2xl">
                An end-to-end AI platform combining Sentinel-1 Synthetic Aperture Radar (SAR), Lagrangian drift physics, AIS transponder gap analysis, and suspect scoring.
              </p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 rounded-full bg-white text-slate-900 font-bold text-xs hover:bg-gray-200 transition-all shadow"
            >
              Explore Live Spills &rarr;
            </button>
          </div>

          {activeTab === 'workflow' ? (
            /* Workflow Section */
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white mb-4">Core System Workflow & Engineering Pipeline</h2>
              
              <div className="space-y-4">
                {steps.map((s) => {
                  const IconComponent = s.icon;
                  return (
                    <div key={s.num} className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl flex flex-col md:flex-row gap-6 items-start hover:border-white/20 transition-all">
                      <div className={`w-12 h-12 rounded-2xl border ${s.color} flex items-center justify-center font-bold text-lg shrink-0`}>
                        <IconComponent className="w-6 h-6" />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-xs font-mono font-bold text-[var(--dash-text-muted)]">STEP {s.num}</span>
                          <h3 className="text-lg font-bold text-white">{s.title}</h3>
                        </div>
                        <p className="text-sm text-white/80 mb-3">{s.desc}</p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {s.details.map((detail, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-[var(--dash-text-muted)]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                              <span>{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Guide Section */
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white mb-4">How to Use the Application</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {guide.map((item, idx) => (
                  <div key={idx} className="bg-white/5 border border-[var(--dash-panel-border)] p-6 rounded-2xl space-y-2">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <ChevronRight className="w-4 h-4 text-purple-400" />
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--dash-text-muted)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default HowItWorks;
