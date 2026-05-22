import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet when used with React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function ChangeView({ center }) {
    const map = useMap();
    map.setView(center);
    return null;
}

function LocationPicker({ onLocationSelect }) {
    useMapEvents({
        click(e) {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

function SriLankaMap({ lat, lng, companyName, industry, isPicker = false, onLocationSelect }) {
    // Default to Colombo coordinates if none provided
    const position = [parseFloat(lat) || 6.9271, parseFloat(lng) || 79.8612];

    return (
        <div style={{ height: '300px', width: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border-color)', cursor: isPicker ? 'crosshair' : 'default' }}>
            <MapContainer center={position} zoom={isPicker ? 8 : 13} style={{ height: '100%', width: '100%' }}>
                <ChangeView center={position} />
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker position={position}>
                    {!isPicker && (
                        <Popup>
                            <div style={{ fontSize: '14px' }}>
                                <strong style={{ color: '#2e67f8' }}>{companyName || 'SkillBridge Member'}</strong><br />
                                <span style={{ color: '#64748b' }}>{industry || 'Digital Services'}</span>
                            </div>
                        </Popup>
                    )}
                </Marker>
                {isPicker && <LocationPicker onLocationSelect={onLocationSelect} />}
            </MapContainer>
        </div>
    );
}

export default SriLankaMap;
