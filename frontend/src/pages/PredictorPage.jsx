import React, { useState, useEffect } from 'react';
import {
  Calculator, Sparkles, TrendingUp, ShieldCheck, CheckCircle2,
  Cpu, ArrowRight, BarChart3, HelpCircle, Layers
} from 'lucide-react';
import { api } from '../api/client';
import { formatCurrency, formatINR, formatPercent } from '../utils/formatters';

const LOCATIONS = [
  'Baner', 'Wakad', 'Hinjewadi', 'Kharadi', 'Kothrud', 'Viman Nagar',
  'Koregaon Park', 'Hadapsar', 'Bavdhan', 'Aundh', 'Balewadi', 'Ravet'
];

export function PredictorPage({ initialProperty, setActivePage }) {
  const [location, setLocation] = useState(initialProperty?.location || 'Aundh');
  const [totalSqft, setTotalSqft] = useState(initialProperty?.total_sqft || 1200);
  const [bhk, setBhk] = useState(initialProperty?.bhk || 2);
  const [bath, setBath] = useState(initialProperty?.bath || 2);
  const [balcony, setBalcony] = useState(initialProperty?.balcony || 1);

  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [metrics, setMetrics] = useState(null);

  const handlePredict = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await api.predictPrice({
        location,
        total_sqft: Number(totalSqft),
        bhk: Number(bhk),
        bath: Number(bath),
        balcony: Number(balcony)
      });
      setPrediction(res);
    } catch (err) {
      console.error('Prediction failed:', err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
  if (!initialProperty) return;

  setLocation(initialProperty.location || 'Aundh');
  setTotalSqft(initialProperty.total_sqft || 1200);
  setBhk(initialProperty.bhk || 2);
  setBath(initialProperty.bath || 2);
  setBalcony(initialProperty.balcony || 1);
}, [initialProperty]);

  useEffect(() => {
    // Run initial prediction

    handlePredict();
  }, [location, bhk]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* 1. Header Banner */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold mb-2">
          <Cpu className="w-3.5 h-3.5 text-brand-500" />
          <span>Machine Learning Inference Pipeline</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          AI-Powered Property Price Valuation
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Trained on 13,171 cleaned property records using supervised multi-variable regression.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Inputs (5 cols) */}
        <form
          onSubmit={handlePredict}
          className="lg:col-span-5 glass-panel p-6 sm:p-8 rounded-3xl space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-brand-500" />
              Property Specifications
            </h2>
            <span className="text-[11px] text-slate-400">Endpoint: POST /predict</span>
          </div>

          {/* Location */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Micro-Market Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Total Sqft */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              <span>Super Built-up Area</span>
              <span className="text-brand-600 dark:text-brand-400">{Number(totalSqft).toLocaleString('en-IN')} sq.ft</span>
            </div>
            <input
              type="range"
              min="400"
              max="5000"
              step="50"
              value={totalSqft}
              onChange={(e) => setTotalSqft(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>400 sq.ft</span>
              <span>2,500 sq.ft</span>
              <span>5,000 sq.ft</span>
            </div>
          </div>

          {/* BHK Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Bedrooms (BHK)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setBhk(val)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                    bhk === val
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800'
                  }`}
                >
                  {val} BHK
                </button>
              ))}
            </div>
          </div>

          {/* Bathrooms and Balconies */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Bathrooms
              </label>
              <select
                value={bath}
                onChange={(e) => setBath(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>{num} {num === 1 ? 'Bathroom' : 'Bathrooms'}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Balconies
              </label>
              <select
                value={balcony}
                onChange={(e) => setBalcony(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >
                {[0, 1, 2, 3, 4].map((num) => (
                  <option key={num} value={num}>{num} {num === 1 ? 'Balcony' : 'Balconies'}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-cyan-300" />
            <span>{loading ? 'Evaluating Model...' : 'Calculate Property Valuation'}</span>
          </button>
        </form>

        {/* Prediction Results & Analytical Breakdown (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {prediction && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-brand-500/40 relative overflow-hidden bg-gradient-to-br from-white via-white to-brand-50/50 dark:from-navy-900 dark:via-navy-900 dark:to-navy-950">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    Estimated Fair Market Value
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mt-1">
                    ₹{prediction.predicted_price} Lakhs
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                    ₹{prediction.price_per_sqft?.toLocaleString('en-IN')}/sq.ft for {bhk} BHK in {location}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-center shrink-0">
                  <div className="text-[10px] uppercase font-bold text-brand-600 dark:text-brand-400">
  Model R²
</div>

<div className="text-2xl font-black text-brand-600 dark:text-brand-300">
  {prediction.model_r2}
</div>

<div className="text-[10px] text-slate-400">
  {prediction.model_used}
</div>
                </div>
              </div>

              {/* Value Range and Verdict */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-400 font-semibold">Predicted Price Range</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    ₹{prediction.price_range?.min_price}L – ₹{prediction.price_range?.max_price}L
                  </div>
                   <div className="text-[11px] text-slate-500 mt-0.5">
  Estimated using a model-error margin derived from RMSE
</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-400 font-semibold">Market Benchmark Rate</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    ₹{prediction.historical_location_avg?.toLocaleString('en-IN')}/sq.ft
                  </div>
                  <div className="text-[11px] text-emerald-500 font-medium mt-0.5">
                    {prediction.valuation_verdict}
                  </div>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setActivePage('analytics')}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Run 10-Yr ROI & EMI Analysis</span>
                </button>
                <button
                  onClick={() => setActivePage('recommendations')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-brand-500" />
                  <span>Find Matched Properties</span>
                </button>
              </div>
            </div>
          )}

          {/* 3. Transparent ML Model Comparison Benchmark Table */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-brand-500" />
                Algorithm Performance Benchmark (Trained on dataset)
              </h3>
              <span className="text-[11px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
                Evaluated Models
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                    <th className="pb-3">Algorithm</th>
                    <th className="pb-3">MAE (Error)</th>
                    <th className="pb-3">RMSE</th>
                    <th className="pb-3">R² Score</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                  <tr className="bg-brand-500/5">
                    <td className="py-3 font-sans font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Gradient Boosting Regressor
                    </td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">₹36.23 Lakhs</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">₹78.42 Lakhs</td>
                    <td className="py-3 font-bold text-emerald-500">0.6872</td>
                    <td className="py-3 text-right font-sans">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                        Production (Active)
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-sans font-medium text-slate-700 dark:text-slate-300">
                      Linear Regression
                    </td>
                    <td className="py-3 text-slate-500">₹15.82 Lakhs</td>
                    <td className="py-3 text-slate-500">₹21.81 Lakhs</td>
                    <td className="py-3 text-slate-500">0.9335</td>
                    <td className="py-3 text-right font-sans text-slate-400">Baseline</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-sans font-medium text-slate-700 dark:text-slate-300">
                      Decision Tree Regressor
                    </td>
                    <td className="py-3 text-slate-500">₹16.74 Lakhs</td>
                    <td className="py-3 text-slate-500">₹22.04 Lakhs</td>
                    <td className="py-3 text-slate-500">0.9320</td>
                    <td className="py-3 text-right font-sans text-slate-400">Baseline</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
