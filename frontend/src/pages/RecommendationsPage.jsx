import React, { useState, useEffect } from 'react';

import {
  Sparkles,
  HeartHandshake,
  CheckCircle2,
  RefreshCw,
  SlidersHorizontal,
  ArrowRight,
  UserCheck,
  ThumbsUp
} from 'lucide-react';

import { api } from '../api/client';
import { PropertyCard } from '../components/PropertyCard';
import { formatCurrency } from '../utils/formatters';

const ALL_LOCATIONS = [
  'Baner',
  'Wakad',
  'Hinjewadi',
  'Kharadi',
  'Kothrud',
  'Viman Nagar',
  'Koregaon Park',
  'Hadapsar',
  'Bavdhan',
  'Aundh',
  'Balewadi',
  'Ravet'
];

export function RecommendationsPage({
  onSelectProperty,
  compareList,
  onToggleCompare,
  setActivePage
}) {
  const [budgetMin, setBudgetMin] = useState(60);
  const [budgetMax, setBudgetMax] = useState(130);

  const [selectedLocations, setSelectedLocations] = useState([
    'Baner',
    'Wakad'
  ]);

  const [bhk, setBhk] = useState(2);

  const [investmentPurpose, setInvestmentPurpose] = useState(
    'Rental Investment'
  );

  const [minArea, setMinArea] = useState(900);

  const [recommendations, setRecommendations] = useState([]);

  const [loading, setLoading] = useState(false);

  // ---------------------------------------------------------
  // FETCH RECOMMENDATIONS
  // ---------------------------------------------------------

  const fetchRecommendations = async () => {
    setLoading(true);

    try {
      const payload = {
        budget_min: Number(budgetMin),
        budget_max: Number(budgetMax),
        preferred_locations: selectedLocations,
        bhk: Number(bhk),
        investment_purpose: investmentPurpose,
        min_area: Number(minArea),
        top_n: 6
      };

      const res = await api.getRecommendations(payload);

      setRecommendations(res.recommendations || []);
    } catch (err) {
      console.error('Recommendation fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------
  // INITIAL RECOMMENDATION LOAD
  // ---------------------------------------------------------

  useEffect(() => {
    fetchRecommendations();
  }, []);

  // ---------------------------------------------------------
  // LOCATION SELECTION
  // ---------------------------------------------------------

  const toggleLocation = (loc) => {
    if (selectedLocations.includes(loc)) {
      // Keep at least one location selected
      if (selectedLocations.length > 1) {
        setSelectedLocations(
          selectedLocations.filter((l) => l !== loc)
        );
      }
    } else {
      setSelectedLocations([
        ...selectedLocations,
        loc
      ]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

      {/* Header Banner */}
      <div>

        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
          <Sparkles className="w-4 h-4" />

          <span>
            Vectorized Cosine Matchmaker
          </span>
        </div>

        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          Personalized Property Recommendation System
        </h1>

        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Uses content-based filtering with multi-dimensional cosine
          similarity across financial yield, budget rationality, and
          personal lifestyle objectives.
        </p>

      </div>

      {/* Interactive Preference Questionnaire */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">

        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-brand-500" />

          Define Your Ideal Property Profile
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">

          {/* Investment Objective */}
          <div>

            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Primary Objective
            </label>

            <div className="space-y-1.5">

              {[
                'Rental Investment',
                'Self-living',
                'Capital Growth'
              ].map((purpose) => (

                <button
                  key={purpose}
                  type="button"
                  onClick={() => setInvestmentPurpose(purpose)}
                  className={`w-full py-2.5 px-3 rounded-xl text-left font-semibold transition-all ${
                    investmentPurpose === purpose
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800'
                  }`}
                >
                  {purpose === 'Rental Investment' &&
                    '💰 Maximize Rental Cashflow'}

                  {purpose === 'Self-living' &&
                    '🏡 Quality Family Living'}

                  {purpose === 'Capital Growth' &&
                    '📈 Long-Term Capital Gain'}
                </button>

              ))}

            </div>

          </div>

          {/* Budget Range */}
          <div>

            <div className="flex justify-between font-bold text-slate-700 dark:text-slate-300 mb-1.5">

              <span>
                Target Budget
              </span>

              <span className="text-brand-600 dark:text-brand-400">
                ₹{budgetMin}L – {formatCurrency(budgetMax)}
              </span>

            </div>

            <input
              type="range"
              min="30"
              max="350"
              step="5"
              value={budgetMax}
              onChange={(e) =>
                setBudgetMax(Number(e.target.value))
              }
              className="w-full accent-brand-500 cursor-pointer mb-3"
            />

            <div className="flex justify-between text-[10px] text-slate-400">

              <span>
                Min: ₹{budgetMin}L
              </span>

              <span>
                Max: ₹{budgetMax}L
              </span>

            </div>

          </div>

          {/* Preferred BHK */}
          <div>

            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-2">
              BHK Configuration
            </label>

            <div className="grid grid-cols-3 gap-1.5">

              {[1, 2, 3, 4, 5].map((num) => (

                <button
                  key={num}
                  type="button"
                  onClick={() => setBhk(num)}
                  className={`py-2 rounded-lg font-bold transition-all ${
                    bhk === num
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {num} BHK
                </button>

              ))}

            </div>

          </div>

          {/* Preferred Locations */}
          <div>

            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Target Locations ({selectedLocations.length} selected)
            </label>

            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">

              {ALL_LOCATIONS.map((loc) => {

                const isSelected =
                  selectedLocations.includes(loc);

                return (

                  <button
                    key={loc}
                    type="button"
                    onClick={() => toggleLocation(loc)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                      isSelected
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-navy-950 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {loc}
                  </button>

                );

              })}

            </div>

          </div>

        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">

          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition-all flex items-center gap-2"
          >

            <Sparkles className="w-4 h-4 text-cyan-300" />

            <span>
              {loading
                ? 'Calculating Cosine Matches...'
                : 'Find Matches For Me'}
            </span>

          </button>

        </div>

      </div>

      {/* Recommendations Results Stream */}
      <div>

        <div className="flex items-center justify-between mb-6">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">

              <ThumbsUp className="w-5 h-5 text-brand-500" />

              Recommended For You

            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ranked using cosine similarity and your selected
              location preferences against your custom criteria.
            </p>

          </div>

          <span className="text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-3 py-1 rounded-full">
            {recommendations.length} Matched Properties
          </span>

        </div>

        {loading ? (

          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">

            <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />

            <p className="text-xs font-semibold">
              Running Scikit-Learn Cosine Similarity...
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {recommendations.map((prop) => (

              <div
                key={prop.id}
                className="relative flex flex-col justify-between"
              >

                {/* Match percentage pill */}
                <div className="absolute top-3 left-3 z-30 px-2.5 py-1 rounded-full bg-emerald-500 text-white font-black text-xs shadow-lg flex items-center gap-1">

                  <Sparkles className="w-3 h-3" />

                  <span>
                    {Math.round(
                      prop.similarity_score * 100
                    )}
                    % Match
                  </span>

                </div>

                <PropertyCard
                  property={prop}
                  onSelect={onSelectProperty}
                  isComparing={
                    compareList.some(
                      (p) => p.id === prop.id
                    )
                  }
                  onToggleCompare={onToggleCompare}
                />

                {/* Match reason card below */}
                {prop.recommendation_reason && (

                  <div className="mt-2 p-3 rounded-xl bg-brand-50 dark:bg-navy-950 border border-brand-200 dark:border-brand-900 text-[11px] text-brand-900 dark:text-brand-300">

                    <span className="font-bold block mb-0.5">
                      💡 Why this property:
                    </span>

                    <p className="opacity-90">
                      {prop.recommendation_reason}
                    </p>

                  </div>

                )}

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}