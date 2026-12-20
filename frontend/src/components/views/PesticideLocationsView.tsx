import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  ExternalLink,
  Search,
  FlaskConical,
  RefreshCw,
  ShieldAlert,
  CheckCircle2,
  Store
} from 'lucide-react';
import { PesticideStore } from '../../types';
import { api } from '../../services/api';

interface PesticideLocationsViewProps {
  initialLat?: number;
  initialLon?: number;
  initialLocationName?: string;
}

const DISEASE_PESTICIDE_MAP = [
  {
    disease: 'Mango Anthracnose',
    pesticides: ['Copper Hydroxide', 'Mancozeb 75% WP', 'Neem Oil 1500ppm'],
    fertilizers: ['Potassium Nitrate (13-0-45)', 'NPK 19:19:19 + Zn/B'],
    dosage: '2.0 g/L Copper + 10 g/L Potassium Nitrate foliar spray',
  },
  {
    disease: 'Peanut Tikka Leaf Spot',
    pesticides: ['Mancozeb 75% WP', 'Tebuconazole', 'Neem Oil 1500ppm'],
    fertilizers: ['Gypsum (Calcium Sulfate)', 'DAP + MOP (20-40-40)'],
    dosage: '2.0 g/L Mancozeb + 200 kg/acre Gypsum at pegging',
  },
  {
    disease: 'Early Blight (Tomato)',
    pesticides: ['Copper Hydroxide', 'Mancozeb 75% WP', 'Bacillus subtilis'],
    fertilizers: ['Calcium Nitrate (15.5-0-0)', 'NPK 19:19:19'],
    dosage: '2.0 g/L Copper + 4 g/L Calcium Nitrate drip fertigation',
  },
  {
    disease: 'Bacterial Leaf Spot (Pepper)',
    pesticides: ['Copper Sulfate', 'Mancozeb', 'Pseudomonas fluorescens'],
    fertilizers: ['Potassium Nitrate (13-0-45)', 'Magnesium Sulfate'],
    dosage: '2.0 g/L Copper-Mancozeb + 3 g/L Potassium Nitrate',
  },
  {
    disease: 'Stripe Rust (Wheat)',
    pesticides: ['Tebuconazole', 'Propiconazole'],
    fertilizers: ['Urea (46-0-0)', 'Zinc Sulfate + Potash'],
    dosage: '1.0 ml/L Propiconazole + 25 kg/acre Urea split top-dress',
  },
  {
    disease: 'Corn Leaf Blight',
    pesticides: ['Propiconazole', 'Mancozeb 75% WP'],
    fertilizers: ['Urea + DAP (32-16-0)', 'Zinc Sulfate (21% Zn)'],
    dosage: '1.0 ml/L Propiconazole + 35 kg/acre side-dress',
  },
  {
    disease: 'Strawberry Gray Mold',
    pesticides: ['Bacillus subtilis', 'Copper Hydroxide'],
    fertilizers: ['Calcium Nitrate + Boron', 'Potassium Sulfate (0-0-50)'],
    dosage: '5.0 ml/L Bacillus subtilis + 3 g/L Calcium Nitrate drip',
  },
  {
    disease: 'Soybean Rust',
    pesticides: ['Tebuconazole', 'Mancozeb 75% WP'],
    fertilizers: ['SSP + Potash (0-16-20)', 'NPK 19:19:19'],
    dosage: '1.0 ml/L Tebuconazole + 30 kg/acre SSP/Potash',
  },
  {
    disease: 'Grape Downy Mildew',
    pesticides: ['Copper Hydroxide', 'Mancozeb 75% WP'],
    fertilizers: ['Potassium Nitrate (13-0-45)', 'Magnesium + Boron'],
    dosage: '2.0 g/L Copper Hydroxide + 4 g/L Potassium Nitrate',
  },
];

const FALLBACK_KPHB_STORES: PesticideStore[] = [
  {
    id: 'KPHB-01',
    name: 'Sri Sai Agro Pesticides & Seeds Center',
    category: 'Pesticide & Bio-Control',
    address: 'Phase 1, Road No. 2, KPHB Colony, Hyderabad, Telangana 500072',
    distance_km: 0.58,
    phone: '+91 98480 31420',
    open_hours: '08:00 AM - 08:30 PM',
    in_stock: ['Copper Hydroxide', 'Mancozeb 75% WP', 'Neem Oil 1500ppm', 'Tebuconazole'],
    lat: 17.4912,
    lon: 78.3991,
    maps_url: 'https://www.google.com/maps/dir/?api=1&destination=17.4912,78.3991',
    source: 'Local Verified Directory',
  },
  {
    id: 'KPHB-03',
    name: 'GreenHarvest Bio-Pesticides & Drip Supply',
    category: 'Organic Bio-Inputs',
    address: 'Phase 6, Near Forum Sujana Mall, KPHB Colony, Hyderabad 500072',
    distance_km: 0.72,
    phone: '+91 99632 45190',
    open_hours: '08:30 AM - 08:00 PM',
    in_stock: ['Organic Neem Azadirachtin', 'Pseudomonas fluorescens', 'Copper Sulfate', 'Sticky Traps'],
    lat: 17.4841,
    lon: 78.3895,
    maps_url: 'https://www.google.com/maps/dir/?api=1&destination=17.4841,78.3895',
    source: 'Local Verified Directory',
  },
  {
    id: 'KPHB-02',
    name: 'Telangana Rythu Seva Agro Kendra',
    category: 'Govt Agri Kendra',
    address: 'JNTU Road, Near KPHB Metro Station, Kukatpally, Hyderabad 500085',
    distance_km: 0.87,
    phone: '+91 40 2315 6780',
    open_hours: '09:00 AM - 06:00 PM',
    in_stock: ['Bacillus subtilis Bio-Fungicide', 'Trichoderma viride', 'Urea & DAP', 'NPK 19:19:19'],
    lat: 17.4948,
    lon: 78.3924,
    maps_url: 'https://www.google.com/maps/dir/?api=1&destination=17.4948,78.3924',
    source: 'Local Verified Directory',
  },
  {
    id: 'KPHB-04',
    name: 'Kukatpally Rythu Bazaar Agro-Inputs',
    category: 'Agro-Chemicals & Seeds',
    address: 'Kukatpally Y-Junction, NH-65, Hyderabad 500072',
    distance_km: 1.77,
    phone: '+91 40 2306 9123',
    open_hours: '06:30 AM - 07:30 PM',
    in_stock: ['Propiconazole', 'Imidacloprid', 'Humic Acid', 'Micronutrient Mix'],
    lat: 17.4820,
    lon: 78.4110,
    maps_url: 'https://www.google.com/maps/dir/?api=1&destination=17.4820,78.4110',
    source: 'Local Verified Directory',
  },
];

export const PesticideLocationsView: React.FC<PesticideLocationsViewProps> = ({
  initialLat = 17.4875,
  initialLon = 78.3953,
  initialLocationName = 'KBHP Colony, Hyderabad',
}) => {
  const [lat, setLat] = useState(initialLat);
  const [lon, setLon] = useState(initialLon);
  const [locationName, setLocationName] = useState(initialLocationName);
  const [stores, setStores] = useState<PesticideStore[]>(FALLBACK_KPHB_STORES);
  const [sourceLabel, setSourceLabel] = useState('KBHP Colony & Hyderabad Agro Directory');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDisease, setSelectedDisease] = useState<string>('All');
  const [selectedStore, setSelectedStore] = useState<PesticideStore | null>(null);

  const fetchStores = async (targetLat: number, targetLon: number, targetName: string) => {
    setLoading(true);
    try {
      const res = await api.getPesticideLocations(targetLat, targetLon, targetName);
      setStores(res.stores);
      setSourceLabel(res.source);
      if (res.stores.length > 0) setSelectedStore(res.stores[0]);
    } catch {
      setStores(FALLBACK_KPHB_STORES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores(lat, lon, locationName);
  }, []);

  const handleUseLiveGPS = () => {
    if (!navigator.geolocation) {
      fetchStores(17.4875, 78.3953, 'KBHP Colony, Hyderabad');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newLat = Number(pos.coords.latitude.toFixed(4));
        const newLon = Number(pos.coords.longitude.toFixed(4));
        const label = `Live GPS (${newLat}°, ${newLon}°)`;
        setLat(newLat);
        setLon(newLon);
        setLocationName(label);
        fetchStores(newLat, newLon, label);
      },
      () => {
        setLat(17.4875);
        setLon(78.3953);
        setLocationName('KBHP Colony, Hyderabad');
        fetchStores(17.4875, 78.3953, 'KBHP Colony, Hyderabad');
      },
      { timeout: 6000 }
    );
  };

  const activeDiseaseSpec = DISEASE_PESTICIDE_MAP.find((d) => d.disease === selectedDisease);

  const filteredStores = stores.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.in_stock.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDisease =
      !activeDiseaseSpec ||
      s.in_stock.some((item) =>
        activeDiseaseSpec.pesticides.some((req) => item.toLowerCase().includes(req.toLowerCase()))
      );

    return matchesSearch && matchesDisease;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Nearby Disease Pesticides & Agro-Supply Locator
            </h2>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {locationName}
            </span>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
              {sourceLabel}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Find verified pesticide dealers, bio-fungicides, and Rythu Kendras near {locationName} ({lat.toFixed(4)}° N, {lon.toFixed(4)}° E).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setLat(17.4875);
              setLon(78.3953);
              setLocationName('KBHP Colony, Hyderabad');
              fetchStores(17.4875, 78.3953, 'KBHP Colony, Hyderabad');
            }}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition cursor-pointer"
          >
            KBHP Colony Preset
          </button>

          <button
            onClick={handleUseLiveGPS}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5" /> Use Live GPS
          </button>

          <button
            onClick={() => fetchStores(lat, lon, locationName)}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Scanning...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Disease -> Recommended Pesticide Filter Bar */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <h3 className="text-sm font-bold text-gray-900">Filter Stores by Crop Disease Treatment</h3>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pesticide (e.g. Copper, Neem)..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedDisease('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedDisease === 'All'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Diseases & Inputs
          </button>
          {DISEASE_PESTICIDE_MAP.map((item) => (
            <button
              key={item.disease}
              onClick={() => setSelectedDisease(item.disease)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedDisease === item.disease
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {item.disease}
            </button>
          ))}
        </div>

        {activeDiseaseSpec && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-amber-900">Pesticides for {activeDiseaseSpec.disease}: </span>
                <span className="text-amber-800 font-semibold">{activeDiseaseSpec.pesticides.join(', ')}</span>
              </div>
              <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
                Protocol: {activeDiseaseSpec.dosage}
              </span>
            </div>
            <div>
              <span className="font-bold text-emerald-900">Recommended Fertilizers: </span>
              <span className="text-emerald-800 font-semibold">{activeDiseaseSpec.fertilizers.join(', ')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Proximity Radar Map (Left) + Store List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Proximity Radar */}
        <div className="lg:col-span-5 bg-[#0b2214] rounded-3xl p-5 border border-[#164329] text-white shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-lime-400 tracking-wider">
                Live Proximity Radar
              </span>
              <h3 className="text-sm font-bold text-white">{locationName}</h3>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-800/80 text-emerald-200">
              {filteredStores.length} Stores Found
            </span>
          </div>

          <div className="w-full aspect-square max-h-[340px] mx-auto my-2">
            <svg viewBox="0 0 360 360" className="w-full h-full">
              {/* Radar rings */}
              <circle cx="180" cy="180" r="150" fill="#0e2c1b" stroke="#1b5338" strokeWidth="1.5" strokeDasharray="4,4" />
              <circle cx="180" cy="180" r="100" fill="none" stroke="#1b5338" strokeWidth="1" strokeDasharray="4,4" />
              <circle cx="180" cy="180" r="50" fill="none" stroke="#1b5338" strokeWidth="1" />
              <line x1="180" y1="20" x2="180" y2="340" stroke="#1b5338" strokeWidth="1" opacity="0.5" />
              <line x1="20" y1="180" x2="340" y2="180" stroke="#1b5338" strokeWidth="1" opacity="0.5" />

              <text x="184" y="42" fill="#6ee7b7" fontSize="9" fontWeight="bold">5+ km</text>
              <text x="184" y="92" fill="#6ee7b7" fontSize="9" fontWeight="bold">2 km</text>
              <text x="184" y="142" fill="#6ee7b7" fontSize="9" fontWeight="bold">1 km</text>

              {/* Store Pins */}
              {filteredStores.slice(0, 8).map((store, idx) => {
                const dLat = (store.lat - lat) * 111;
                const dLon = (store.lon - lon) * 105;
                const angle = Math.atan2(dLat, dLon);
                const radius = Math.min(140, Math.max(28, store.distance_km * 32));
                const px = 180 + Math.cos(angle) * radius;
                const py = 180 - Math.sin(angle) * radius;
                const isSel = selectedStore?.id === store.id;

                return (
                  <g
                    key={store.id}
                    onClick={() => setSelectedStore(store)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={px}
                      cy={py}
                      r={isSel ? 13 : 10}
                      fill={isSel ? '#84cc16' : '#10b981'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={px}
                      y={py + 3.5}
                      textAnchor="middle"
                      fill={isSel ? '#052e16' : '#ffffff'}
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}

              {/* Center Farm/User Marker */}
              <circle cx="180" cy="180" r="14" fill="#38bdf8" opacity="0.25" />
              <circle cx="180" cy="180" r="7" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
            </svg>
          </div>

          {selectedStore && (
            <div className="p-3.5 rounded-2xl bg-[#113521] border border-[#1d5737] space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-lime-300">{selectedStore.name}</span>
                <span className="font-extrabold text-white">{selectedStore.distance_km} km</span>
              </div>
              <p className="text-[11px] text-emerald-200/80">{selectedStore.address}</p>
              <a
                href={selectedStore.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-emerald-950 font-extrabold text-[11px] transition"
              >
                Navigate in Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>

        {/* Store Cards Grid */}
        <div className="lg:col-span-7 space-y-3">
          {filteredStores.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-xs text-gray-400 border border-gray-200">
              No nearby stores matched that specific filter. Try selecting "All Diseases & Inputs".
            </div>
          ) : (
            filteredStores.map((store, idx) => (
              <div
                key={store.id}
                onClick={() => setSelectedStore(store)}
                className={`bg-white rounded-2xl p-4 border transition cursor-pointer shadow-sm hover:shadow-md ${
                  selectedStore?.id === store.id
                    ? 'border-emerald-500 ring-1 ring-emerald-200'
                    : 'border-gray-200/80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-700 text-white text-[10px] font-bold inline-flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-gray-900">{store.name}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {store.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      {store.address}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500 pt-1">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-gray-400" /> {store.phone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" /> {store.open_hours}
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
                    <span className="text-sm font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-100">
                      {store.distance_km} km away
                    </span>
                    <a
                      href={store.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition inline-flex items-center gap-1 shadow-sm"
                    >
                      Directions <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* In-stock pesticides */}
                <div className="mt-3 pt-2.5 border-t border-gray-100 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase mr-1 flex items-center gap-1">
                    <FlaskConical className="w-3 h-3 text-emerald-600" /> In Stock:
                  </span>
                  {store.in_stock.map((item) => (
                    <span
                      key={item}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-gray-100 text-gray-700 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> {item}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
