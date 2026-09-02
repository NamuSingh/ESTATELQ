import React, { useState, useEffect } from 'react';
import {
  Scale, Sparkles, CheckCircle2, Trophy, ArrowRight,
  TrendingUp, ShieldCheck, X, Plus, AlertCircle, RefreshCw
} from 'lucide-react';
import { api } from '../api/client';
import { InvestmentScoreBadge, RiskBadge } from '../components/InvestmentScoreBadge';

export function ComparePage({
  compareList,
  onRemoveFromCompare,
  onClearCompare,
  onSelectProperty,
  setActivePage
}) {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [allProperties, setAllProperties] = useState([]);
  const [selectedToAdd, setSelectedToAdd] = useState('');

  // Fetch comparison data when compareList changes
  useEffect(() => {
    async function loadComparison() {
      if (compareList.length < 2) {
        setComparison(null);
        return;
      }
      setLoading(true);
      try {
        const ids = compareList.map((p) => p.id);
        const res = await api.compareProperties(ids);
        setComparison(res);
      } catch (err) {
        console.error('Comparison error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadComparison();
  }, [compareList]);

  // Load properties list to allow adding more
  useEffect(() => {
    api.getProperties({ limit: 50 }).then((data) => setAllProperties(data)).catch(() => {});
  }, []);

  const handleAddProperty = (propId) => {
    if (!propId) return;
    const prop = allProperties.find((p) => p.id === propId);
    if (prop && !compareList.some((p) => p.id === prop.id) && compareList.length < 4) {
      // Add via synthetic trigger
      onSelectProperty(prop); // or custom add
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
            <Scale className="w-4 h-4" />
            <span>Multi-Property Benchmarking Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Side-by-Side Property Comparison
          </h1>
        </div>

        {compareList.length > 0 && (
          <button
            onClick={onClearCompare}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-500 bg-rose-500/10 hover:bg-rose-500/20 transition-colors w-fit"
          >
            Clear Selection ({compareList.length})
          </button>
        )}
      </div>

      {/* When fewer than 2 properties are in tray */}
      {compareList.length < 2 ? (
        <div className="glass-panel p-12 text-center rounded-3xl space-y-4 max-w-2xl mx-auto my-12">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
            <Scale className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Select 2 to 4 Properties to Compare
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Compare yields, 5-year capital appreciation, price per sqft, and risk scores side-by-side with automatic Best Value detection.
          </p>

          <button
            onClick={() => setActivePage('search')}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition-all inline-flex items-center gap-2 mt-2"
          >
            <span>Browse & Pick Properties</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400 gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />
          <p className="text-xs font-semibold">Running multi-factor comparison algorithm...</p>
        </div>
      ) : comparison ? (
        <div className="space-y-8">
          {/* Best Value Highlight Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-brand-500/15 border border-emerald-500/40 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  ESTATELQ Best Value Recommendation
                </h3>
                <p className="text-sm font-medium text-slate-900 dark:text-white mt-1 leading-relaxed">
                  {comparison.best_value_reason}
                </p>
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="glass-panel rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-navy-950/80 border-b border-slate-200 dark:border-slate-800">
                    <th className="p-5 font-bold text-slate-400 w-48">Feature Parameter</th>
                    {comparison.properties.map((p) => {
                      const isBest = p.id === comparison.best_value_property_id;
                      return (
                        <th
                          key={p.id}
                          className={`p-5 min-w-[240px] align-top relative ${
                            isBest ? 'bg-brand-500/5 dark:bg-brand-500/10' : ''
                          }`}
                        >
                          {isBest && (
                            <div className="absolute top-2 right-4 inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500 text-white shadow-sm">
                              <Trophy className="w-3 h-3" /> Best Value
                            </div>
                          )}
                          <div className="relative h-28 rounded-xl overflow-hidden mb-3">
                            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                            <button
                              onClick={() => onRemoveFromCompare(p.id)}
                              className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white hover:bg-rose-600 transition-colors"
                              title="Remove from comparison"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{p.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">📍 {p.location}</div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {/* Price */}
                  <tr>
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Total Purchase Price</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-black text-slate-900 dark:text-white text-sm">
                        {p.price}
                      </td>
                    ))}
                  </tr>

                  {/* Price per sq.ft */}
                  <tr className="bg-slate-50/50 dark:bg-navy-950/30">
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Price per Sq.ft</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-bold text-brand-600 dark:text-brand-400">
                        {p.price_per_sqft}
                      </td>
                    ))}
                  </tr>

                  {/* Super Built-up Area */}
                  <tr>
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Super Built-up Area</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-medium text-slate-800 dark:text-slate-200">
                        {p.area}
                      </td>
                    ))}
                  </tr>

                  {/* Configuration */}
                  <tr className="bg-slate-50/50 dark:bg-navy-950/30">
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Configuration</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-medium text-slate-800 dark:text-slate-200">
                        {p.bhk} BHK ({p.property_type})
                      </td>
                    ))}
                  </tr>

                  {/* Rental Yield */}
                  <tr>
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Gross Rental Yield</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-black text-emerald-500">
                        {p.rental_yield} ({p.monthly_rent}/mo)
                      </td>
                    ))}
                  </tr>

                  {/* Estimated 5-Yr ROI */}
                  <tr className="bg-slate-50/50 dark:bg-navy-950/30">
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Projected 5-Yr Total ROI</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-extrabold text-indigo-500">
                        {p.roi_5yr}
                      </td>
                    ))}
                  </tr>

                  {/* Investment Score */}
                  <tr>
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Investment Score</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4">
                        <InvestmentScoreBadge score={p.investment_score} />
                      </td>
                    ))}
                  </tr>

                  {/* Location Infrastructure Score */}
                  <tr className="bg-slate-50/50 dark:bg-navy-950/30">
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Location Score</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 font-bold text-slate-900 dark:text-white">
                        {p.location_score}/100
                      </td>
                    ))}
                  </tr>

                  {/* Risk Profile */}
                  <tr>
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Risk Assessment</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4">
                        <RiskBadge level={p.risk_level} />
                      </td>
                    ))}
                  </tr>

                  {/* Amenities */}
                  <tr className="bg-slate-50/50 dark:bg-navy-950/30">
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">Society Amenities</td>
                    {comparison.properties.map((p) => (
                      <td key={p.id} className="p-4 text-slate-700 dark:text-slate-300">
                        {p.amenities_count} Premium Amenities Included
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
