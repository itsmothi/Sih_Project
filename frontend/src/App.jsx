import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import SpillDetail from './pages/SpillDetail';
import SatelliteFeed from './pages/SatelliteFeed';
import VesselTracking from './pages/VesselTracking';
import Reports from './pages/Reports';
import GlobalMap from './pages/GlobalMap';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import HowItWorks from './pages/HowItWorks';
import './theme/dashboard-theme.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/spill/:id" element={<SpillDetail />} />
        <Route path="/satellite-feed" element={<SatelliteFeed />} />
        <Route path="/vessel-tracking" element={<VesselTracking />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/dossiers" element={<Reports />} />
        <Route path="/global-map" element={<GlobalMap />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
