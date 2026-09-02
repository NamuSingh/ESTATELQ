import React, { useState, useEffect } from 'react';
import {
  Search, SlidersHorizontal, MapPin, Bed, Building,
  DollarSign, RotateCcw, Filter, Grid, List, Sparkles, RefreshCw
} from 'lucide-react';
import { api } from '../api/client';
import { PropertyCard } from '../components/PropertyCard';
import { formatCurrency } from '../utils/formatters';

const LOCATIONS = [
  'All', 'Baner', 'Wakad', 'Hinjewadi', 'Kharadi', 'Kothrud',
  'Viman Nagar', 'Koregaon Park', 'Hadapsar', 'Bavdhan', 'Aundh', 'Balewadi', 'Ravet'
];

const PROPERTY_TYPES = ['All', 'Apartment', 'Luxury Villa', 'Penthouse', 'Studio', 'Gated Community Row House'];

export function SearchPage({
  onSelectProperty,
  compareList,
  onToggleCompare
}) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [location, setLocation] = useState('All');
  const [bhk, setBhk] = useState(0); // 0 = all
  const [propertyType, setPropertyType] = useState('All');
  const [minPrice, setMinPrice] = useState(25);
  const [maxPrice, setMaxPrice] = useState(400);
  const [minArea, setMinArea] = useState(400);
  const [maxArea, setMaxArea] = useState(5000);
  const [minScore, setMinScore] = useState(6.0);
  const [riskLevel, setRiskLevel] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [searchTerm, setSearchTerm] = useState('');

  // Mobile filter drawer toggle
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = {
        location: location !== 'All' ? location : undefined,
        bhk: bhk > 0 ? bhk : undefined,
        property_type: propertyType !== 'All' ? propertyType : undefined,
        min_price: minPrice,
        max_price: maxPrice,
        min_area: minArea,
        max_area: maxArea,
        min_investment_score: minScore > 6.0 ? minScore : undefined,
        risk_level: riskLevel !== 'All' ? riskLevel : undefined,
        sort_by: sortBy,
        limit: 100
      };
      const data = await api.getProperties(params);
      
      // Client-side search term match if any
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        setProperties(data.filter((p) => p.name.toLowerCase().includes(term) || p.location.toLowerCase().includes(term)));
      } else {
        setProperties(data);
      }
    } catch (err) {
      console.error('Failed to load properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [location, bhk, propertyType, minPrice, maxPrice, minArea, maxArea, minScore, riskLevel, sortBy]);

  const handleResetFilters = () => {
    setLocation('All');
    setBhk(0);
    setPropertyType('All');
    setMinPrice(25);
    setMaxPrice(400);
    setMinArea(400);
    setMaxArea(5000);
    setMinScore(6.0);
    setRiskLevel('All');
    setSortBy('recommended');
    setSearchTerm('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Quick Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
            Real Estate Discovery Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Explore Institutional & Retail Properties
          </h1>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by project name or corridor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchProperties()}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
            />
          </div>

          <button
            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            className="lg:hidden p-2.5 rounded-xl bg-brand-600 text-white flex items-center gap-1.5 text-xs font-bold shadow-md"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:block ${
            showFilterDrawer ? 'block' : 'hidden'
          } glass-panel p-6 rounded-3xl space-y-6 lg:sticky lg:top-24 max-h-[85vh] overflow-y-auto`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-500" />
              Advanced Filters
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Location Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Prime Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* BHK Pill Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              BHK Configuration
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'All BHK', val: 0 },
                { label: '1 BHK', val: 1 },
                { label: '2 BHK', val: 2 },
                { label: '3 BHK', val: 3 },
                { label: '4 BHK', val: 4 },
                { label: '5 BHK', val: 5 },
              ].map((item) => (
                <button
                  key={item.val}
                  onClick={() => setBhk(item.val)}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    bhk === item.val
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Range Slider */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              <span>Budget Range</span>
              <span className="text-brand-600 dark:text-brand-400">
                ₹{minPrice}L – {formatCurrency(maxPrice)}
              </span>
            </div>
            <div className="space-y-2">
              <input
                type="range"
                min="25"
                max="400"
                step="5"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>₹25L</span>
                <span>₹1.5 Cr</span>
                <span>₹4 Cr+</span>
              </div>
            </div>
          </div>

          {/* Property Type */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Property Type
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
            >
              {PROPERTY_TYPES.map((pt) => (
                <option key={pt} value={pt}>{pt}</option>
              ))}
            </select>
          </div>

          {/* Minimum Investment Score */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              <span>Min Investment Score</span>
              <span className="text-emerald-500 font-extrabold">{minScore.toFixed(1)}/10</span>
            </div>
            <input
              type="range"
              min="6.0"
              max="9.5"
              step="0.1"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Risk Level */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Risk Tolerance
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {['All', 'Low Risk', 'Medium Risk', 'High Risk'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRiskLevel(r)}
                  className={`py-2 text-[11px] font-semibold rounded-lg transition-all ${
                    riskLevel === r
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Stream */}
        <main className="lg:col-span-3 space-y-6">
          {/* Controls Bar */}
          <div className="glass-panel px-5 py-3.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Showing <span className="font-bold text-slate-900 dark:text-white">{properties.length}</span> institutional properties
            </div>

            {/* Sort Options */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <span className="text-xs text-slate-400">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >
                <option value="recommended">⭐ AI Best Score & Yield</option>
                <option value="score_desc">🏆 Highest Investment Score</option>
                <option value="yield_desc">💰 Highest Rental Yield</option>
                <option value="price_asc">💵 Price: Low to High</option>
                <option value="price_desc">💎 Price: High to Low</option>
                <option value="area_desc">📐 Area: Largest First</option>
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />
              <p className="text-xs font-semibold">Filtering properties across database...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-3xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No Properties Found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No properties match your current combination of filters. Try broadening your budget range, area, or selecting "All" locations.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-md"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  onSelect={onSelectProperty}
                  isComparing={compareList.some((p) => p.id === prop.id)}
                  onToggleCompare={onToggleCompare}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
