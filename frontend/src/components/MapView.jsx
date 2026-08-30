import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon issue in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const MapView = ({ spill, estimate, vessels }) => {
  const center = [spill.lat, spill.lon];

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-[var(--dash-panel-border)]">
      <MapContainer center={center} zoom={10} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />

        {/* The Spill Point */}
        <Marker position={[spill.lat, spill.lon]}>
          <Popup>
            <div className="text-slate-900">
              <strong>Oil Spill Detection</strong><br />
              Confidence: {spill.confidence.toFixed(2)}
            </div>
          </Popup>
        </Marker>

        {/* The Estimated Origin Zone */}
        {estimate && (
          <>
            <Marker position={[estimate.origin_lat, estimate.origin_lon]}>
              <Popup>
                <div className="text-slate-900">
                  <strong>Estimated Origin</strong><br />
                  Time Window: {new Date(estimate.origin_time_earliest).toLocaleDateString()} - {new Date(estimate.origin_time_latest).toLocaleDateString()}
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[estimate.origin_lat, estimate.origin_lon]}
              radius={estimate.radius_km * 1000}
              pathOptions={{ color: 'purple', fillColor: 'purple', fillOpacity: 0.3 }}
            />
          </>
        )}

        {/* Vessels */}
        {vessels && vessels.map((v) => (
          <Marker key={v.id} position={[v.lat, v.lon]}>
            <Popup>
              <div className="text-slate-900">
                <strong>{v.name || 'Unknown Vessel'}</strong><br />
                MMSI: {v.mmsi}<br />
                {v.is_dark ? <span className="text-red-600 font-bold">Dark Vessel</span> : 'AIS Active'}
              </div>
          </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
