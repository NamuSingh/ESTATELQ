import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin, Train, Briefcase, GraduationCap, HeartPulse,
  ShoppingBag, Sparkles, Filter, Eye, ArrowRight, RefreshCw
} from 'lucide-react';
import { api } from '../api/client';
import { formatCurrency, formatSqft } from '../utils/formatters';
import { InvestmentScoreBadge } from '../components/InvestmentScoreBadge';

// Fix Leaflet default marker icons issue in React bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom HTML DivIcon for properties
function createPropertyMarker(priceLakhs, invScore) {
  const isHigh = invScore >= 8.8;
  const bgColor = isHigh ? '#10B981' : '#6366F1';
  
  return L.divIcon({
    className: 'custom-property-pin',
    html: `
      <div style="
        background: ${bgColor};
        color: white;
        padding: 3px 6px;
        border-radius: 8px;
        font-weight: 800;
        font-size: 10px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        border: 2px solid white;
        white-space: nowrap;
        display: flex;
        align-items: center;
        gap: 3px;
      ">
        <span>₹${priceLakhs}L</span>
      </div>
    `,
    iconSize: [45, 25],
    iconAnchor: [22, 12]
  });
}

// Map pan/zoom helper component
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
}

const CORRIDOR_CENTERS = {
  'All Pune': [18.5500, 73.8300],
  'Baner': [18.5590, 73.7868],
  'Wakad': [18.5987, 73.7628],
  'Hinjewadi': [18.5913, 73.7389],
  'Kharadi': [18.5514, 73.9348],
  'Kothrud': [18.5074, 73.8077],
  'Viman Nagar': [18.5679, 73.9143],
  'Koregaon Park': [18.5362, 73.8940],
  'Hadapsar': [18.5089, 73.9259]
};

export function MapPage({ onSelectProperty, setActivePage }) {
  const [properties, setProperties] = useState([]);
  const [selectedCorridor, setSelectedCorridor] = useState('All Pune');
  const [mapCenter, setMapCenter] = useState([18.5500, 73.8300]);
  const [mapZoom, setMapZoom] = useState(12);
  const [activeProperty, setActiveProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  // Amenity filters toggle
  const [filterBhk, setFilterBhk] = useState(0);

  useEffect(() => {
    async function loadProperties() {
      setLoading(true);
      try {
        const data = await api.getProperties({ limit: 100 });
        setProperties(data);
        if (data.length > 0) {
          setActiveProperty(data[0]);
        }
      } catch (err) {
        console.error('Failed to load map properties:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handleCorridorClick = (name) => {
    setSelectedCorridor(name);
    const coords = CORRIDOR_CENTERS[name];
    if (coords) {
      setMapCenter(coords);
      setMapZoom(name === 'All Pune' ? 12 : 14);
    }
  };

  const filteredProperties = properties.filter((p) => {
    if (selectedCorridor !== 'All Pune' && p.location !== selectedCorridor) return false;
    if (filterBhk > 0 && p.bhk !== filterBhk) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
            <MapPin className="w-4 h-4" />
            <span>Interactive Geospatial GIS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Geospatial Property & Amenity Map
          </h1>
        </div>

        {/* Quick Corridor Buttons */}
        <div className="flex flex-wrap gap-1.5 max-w-xl">
          {Object.keys(CORRIDOR_CENTERS).map((corridor) => (
            <button
              key={corridor}
              onClick={() => handleCorridorClick(corridor)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCorridor === corridor
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800'
              }`}
            >
              {corridor}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map + Property Preview Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[650px]">
        {/* Leaflet Map (8 cols) */}
        <div className="lg:col-span-8 glass-panel p-2 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />
              <p className="text-xs font-semibold">Initializing OpenStreetMap Geospatial Layer...</p>
            </div>
          ) : (
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              scrollWheelZoom={true}
              className="w-full h-full rounded-2xl"
            >
              <MapController center={mapCenter} zoom={mapZoom} />
              
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {filteredProperties.map((prop) => (
                <Marker
                  key={prop.id}
                  position={[prop.latitude, prop.longitude]}
                  icon={createPropertyMarker(prop.price, prop.investment_score)}
                  eventHandlers={{
                    click: () => setActiveProperty(prop)
                  }}
                >
                  <Popup>
                    <div className="p-3 w-56 text-slate-100">
                      <div className="text-[10px] text-brand-400 font-bold uppercase">{prop.location}</div>
                      <div className="text-xs font-bold line-clamp-1 mb-1">{prop.name}</div>
                      <div className="text-sm font-black text-white">{formatCurrency(prop.price)}</div>
                      <div className="text-[10px] text-slate-300 mt-1">
                        {prop.bhk} BHK • {formatSqft(prop.total_sqft)} • Yield: {prop.rental_yield}%
                      </div>
                      <button
                        onClick={() => onSelectProperty(prop)}
                        className="w-full mt-2 py-1 px-2 rounded-md bg-brand-600 hover:bg-brand-500 text-white text-[10px] font-bold text-center"
                      >
                        View Full Dossier
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}

          {/* Map Overlay Badge */}
          <div className="absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{filteredProperties.length} Properties Displayed</span>
          </div>
        </div>

        {/* Selected Property Slideover Dossier (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-3xl overflow-y-auto flex flex-col justify-between">
          {activeProperty ? (
            <div className="space-y-4">
              <div className="relative h-44 rounded-2xl overflow-hidden">
                <img
                  src={activeProperty.image_url}
                  alt={activeProperty.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <InvestmentScoreBadge score={activeProperty.investment_score} />
                </div>
                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-bold">
                  {formatCurrency(activeProperty.price)}
                </div>
              </div>

              <div>
                <div className="text-xs text-brand-600 dark:text-brand-400 font-bold uppercase">
                  📍 {activeProperty.location}, Pune
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                  {activeProperty.name}
                </h3>
              </div>

              {/* Key Specs */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Configuration</span>
                  <span className="font-bold text-slate-900 dark:text-white">{activeProperty.bhk} BHK • {activeProperty.bath} Bath</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Gross Yield</span>
                  <span className="font-black text-emerald-500">{activeProperty.rental_yield}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Area</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatSqft(activeProperty.total_sqft)}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Rate</span>
                  <span className="font-bold text-brand-500">₹{activeProperty.price_per_sqft}/sqft</span>
                </div>
              </div>

              {/* Nearby Hotspots */}
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 block text-[11px]">
                  Transit & Hotspot Proximity:
                </span>
                <div className="flex items-center justify-between text-slate-500 py-1 border-b border-slate-100 dark:border-slate-800/80">
                  <span className="flex items-center gap-1.5"><Train className="w-3.5 h-3.5 text-brand-500" /> Metro Station</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{activeProperty.nearby_amenities?.metro_station_km || 1.2} km</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 py-1 border-b border-slate-100 dark:border-slate-800/80">
                  <span className="flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5 text-brand-500" /> IT Tech Park</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{activeProperty.nearby_amenities?.it_park_km || 2.5} km</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 py-1">
                  <span className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5 text-brand-500" /> Top School</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{activeProperty.nearby_amenities?.top_school_km || 0.9} km</span>
                </div>
              </div>

              {/* Full Details Button */}
              <button
                onClick={() => onSelectProperty(activeProperty)}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2 mt-4"
              >
                <span>Open Full Property Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="text-center py-20 text-slate-400 text-xs">
              Click any property pin on the map to inspect its analytics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
