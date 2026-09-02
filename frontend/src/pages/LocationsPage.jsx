import React, { useState, useEffect } from 'react';
import {
  MapPin, GraduationCap, HeartPulse, Train, Briefcase,
  ShoppingBag, Shield, TrendingUp, Sparkles, RefreshCw,
  Building, CheckCircle2, ArrowRight
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip
} from 'recharts';
import { api } from '../api/client';
import { formatCurrency } from '../utils/formatters';

export function LocationsPage({ setActivePage, onSelectLocationFilter }) {
  const [locations, setLocations] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLocations() {
      setLoading(true);
      try {
        const data = await api.getLocations();
        setLocations(data);
        if (data.length > 0) {
          setSelectedLoc(data[0]);
        }
      } catch (err) {
        console.error('Failed to load locations:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLocations();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />
        <p className="text-sm font-medium">Computing Multi-Pillar Location Intelligence...</p>
      </div>
    );
  }

  const radarData = selectedLoc ? [
    { subject: 'Education', score: selectedLoc.scores?.education || 85, fullMark: 100 },
    { subject: 'Healthcare', score: selectedLoc.scores?.healthcare || 85, fullMark: 100 },
    { subject: 'Transport', score: selectedLoc.scores?.transport || 85, fullMark: 100 },
    { subject: 'Employment', score: selectedLoc.scores?.employment || 90, fullMark: 100 },
    { subject: 'Retail & Lifestyle', score: selectedLoc.scores?.retail || 88, fullMark: 100 },
    { subject: 'Safety', score: selectedLoc.scores?.safety || 90, fullMark: 100 },
    { subject: 'Investment', score: selectedLoc.scores?.investment_potential || 92, fullMark: 100 }
  ] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
          <MapPin className="w-4 h-4" />
          <span>Geospatial Intelligence Engine</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          Micro-Market & Location Intelligence 360°
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Multi-variable scoring index evaluating schools, healthcare, metro corridors, IT employment density, lifestyle, and historical price appreciation.
        </p>
      </div>

      {/* Main Interactive Showcase */}
      {selectedLoc && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Radar & Scores Breakdown (7 cols) */}
          <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Corridor Profile
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
                  {selectedLoc.name} Location Score
                </h2>
              </div>

              <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-purple text-white text-center shadow-lg">
                <div className="text-[10px] uppercase font-bold text-slate-200">Overall Score</div>
                <div className="text-3xl font-black">{selectedLoc.overall_score}</div>
                <div className="text-[9px] opacity-80">/100 Index</div>
              </div>
            </div>

            {/* Radar Chart */}
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                  <PolarGrid stroke="#334155" opacity={0.3} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                  <Radar
                    name={selectedLoc.name}
                    dataKey="score"
                    stroke="#6366F1"
                    fill="#6366F1"
                    fillOpacity={0.4}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', color: '#fff' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Pillar Score Bars */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                <div className="text-slate-400 flex items-center gap-1 mb-1">
                  <GraduationCap className="w-3.5 h-3.5 text-brand-500" /> Education
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {selectedLoc.scores?.education}/100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                <div className="text-slate-400 flex items-center gap-1 mb-1">
                  <HeartPulse className="w-3.5 h-3.5 text-rose-500" /> Healthcare
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {selectedLoc.scores?.healthcare}/100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                <div className="text-slate-400 flex items-center gap-1 mb-1">
                  <Train className="w-3.5 h-3.5 text-cyan-500" /> Transport
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {selectedLoc.scores?.transport}/100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                <div className="text-slate-400 flex items-center gap-1 mb-1">
                  <Briefcase className="w-3.5 h-3.5 text-indigo-500" /> Employment
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {selectedLoc.scores?.employment}/100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                <div className="text-slate-400 flex items-center gap-1 mb-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-500" /> Retail
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {selectedLoc.scores?.retail}/100
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">
                <div className="text-slate-400 flex items-center gap-1 mb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Appreciation
                </div>
                <div className="text-base font-black text-emerald-500">
                  {selectedLoc.scores?.investment_potential}/100
                </div>
              </div>
            </div>
          </div>

          {/* Details & Upcoming Infrastructure (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Overview Card */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Neighborhood Profile
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedLoc.description}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block">Avg Rate / Sqft</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    ₹{selectedLoc.avg_price_per_sqft?.toLocaleString('en-IN')}/sq.ft
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Historical 5-Yr CAGR</span>
                  <span className="font-bold text-emerald-500">
                    +{selectedLoc.historical_cagr_5yr}% per year
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Gross Yield Avg</span>
                  <span className="font-bold text-brand-500">
                    {selectedLoc.rental_yield_base}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Tenant Demand Index</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedLoc.rental_demand_index}/100
                  </span>
                </div>
              </div>
            </div>

            {/* Upcoming Infrastructure Projects */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building className="w-4 h-4 text-brand-500" />
                Upcoming Infrastructure Catalysts
              </h3>
              <div className="space-y-2">
                {(selectedLoc.upcoming_infra || []).map((infra, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800 text-xs flex items-center gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{infra}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid of All Locations */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          All 12 Monitored Micro-Markets
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {locations.map((loc) => (
            <div
              key={loc.name}
              onClick={() => setSelectedLoc(loc)}
              className={`p-4 rounded-2xl cursor-pointer transition-all ${
                selectedLoc?.name === loc.name
                  ? 'glass-panel border-brand-500 ring-2 ring-brand-500/30'
                  : 'glass-card hover:border-slate-400 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">{loc.name}</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-black bg-brand-500/20 text-brand-600 dark:text-brand-400">
                  {loc.overall_score}/100
                </span>
              </div>
              <div className="text-xs text-slate-500 space-y-1">
                <div className="flex justify-between">
                  <span>Avg Rate:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">₹{loc.avg_price_per_sqft}/sqft</span>
                </div>
                <div className="flex justify-between">
                  <span>Gross Yield:</span>
                  <span className="font-semibold text-emerald-500">{loc.rental_yield_base}%</span>
                </div>
                <div className="flex justify-between">
                  <span>5-Yr CAGR:</span>
                  <span className="font-semibold text-indigo-500">+{loc.historical_cagr_5yr}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
