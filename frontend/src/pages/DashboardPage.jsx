import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, TrendingUp, MapPin, Building, ShieldCheck,
  Sparkles, ArrowRight, BarChart3, PieChart as PieIcon,
  Calculator, Bot, RefreshCw, Layers
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';
import { api } from '../api/client';
import { PropertyCard } from '../components/PropertyCard';
import { formatCurrency, formatINR, formatSqft } from '../utils/formatters';

const PIE_COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B'];

export function DashboardPage({
  setActivePage,
  onSelectProperty,
  compareList,
  onToggleCompare
}) {
  const [stats, setStats] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mini calculator state
  const [calcPrice, setCalcPrice] = useState(85);
  const [calcRent, setCalcRent] = useState(28000);
  const calcYield = calcPrice > 0 ? ((calcRent * 12) / (calcPrice * 100000)) * 100 : 0;
  const calc5YrValue = calcPrice * Math.pow(1.08, 5);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [statsData, recData] = await Promise.all([
          api.getMarketStats(),
          api.getRecommendations({
            budget_min: 60,
            budget_max: 150,
            investment_purpose: 'Rental Investment',
            top_n: 3
          })
        ]);
        setStats(statsData);
        setRecommended(recData.recommendations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />
        <p className="text-sm font-medium">Loading Institutional Real Estate Analytics...</p>
      </div>
    );
  }

  const locationChartData = stats?.location_summary?.slice(0, 8) || [];
  const priceBracketData = stats?.price_brackets || [];
  const bhkData = stats?.bhk_distribution || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
            <LayoutDashboard className="w-4 h-4" />
            <span>Executive Investment Terminal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Market Analytics & Performance Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActivePage('search')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
          >
            Filter Database
          </button>
          <button
            onClick={() => setActivePage('chat')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 transition-all flex items-center gap-1.5"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Ask Advisor</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards (Market Overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Average Property Price</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            ₹{stats?.avg_property_price_lakhs} Lakhs
          </div>
          <div className="flex items-center gap-1 text-xs text-brand-500 font-semibold mt-2">
            <span>Avg Rate: ₹{stats?.avg_price_per_sqft?.toLocaleString('en-IN')}/sq.ft</span>
          </div>
          <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-brand-500/10 text-brand-500">
            <Building className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Top Investment Location</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {stats?.best_investment_location}
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-500 font-semibold mt-2">
            <span>Location Score: {stats?.best_investment_score}/100</span>
          </div>
          <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <MapPin className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Highest Rental Yield</div>
          <div className="text-2xl font-black text-emerald-500 mt-1">
            {stats?.highest_yield_percent}%
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400 font-semibold mt-2">
            <span>📍 {stats?.highest_yield_location} IT Corridor</span>
          </div>
          <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Active Properties Analyzed</div>
          <div className="text-2xl font-black text-brand-600 dark:text-brand-400 mt-1">
            {stats?.total_properties} Units
          </div>
          <div className="flex items-center gap-1 text-xs text-indigo-400 font-semibold mt-2">
            <span>12 Core Metro Micro-Markets</span>
          </div>
          <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Price Trends & Analytics Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Price per sq.ft Bar Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-brand-500" />
                Average Price per Sq.ft by Prime Corridor
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Benchmark rates across Pune residential sub-markets</p>
            </div>
            <span className="text-xs font-bold text-brand-500 bg-brand-500/10 px-2.5 py-1 rounded-lg">
              Live Rates
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationChartData} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis
                  dataKey="location"
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', color: '#fff' }}
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}/sq.ft`, 'Avg Rate']}
                />
                <Bar dataKey="avg_price_per_sqft" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Price Distribution Breakdown */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
              <PieIcon className="w-4 h-4 text-accent-purple" />
              Inventory Price Distribution
            </h3>
            <p className="text-xs text-slate-400 mb-4">Properties segmented by budget bracket</p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priceBracketData}
                    dataKey="count"
                    nameKey="bracket"
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    innerRadius={38}
                    paddingAngle={4}
                  >
                    {priceBracketData.map((_, idx) => (
                      <Cell key={`cell-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-4 border-t border-slate-100 dark:border-slate-800">
            {priceBracketData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                <span className="text-slate-500 dark:text-slate-400">{item.bracket}:</span>
                <span className="font-bold text-slate-900 dark:text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Quick Investment Calculator & AI Chat Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Calculator */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl bg-gradient-to-r from-brand-500/5 via-purple-500/5 to-transparent">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-brand-500" />
                Quick Investment Calculator
              </h3>
              <p className="text-xs text-slate-400">Simulate yields & 5-year capital appreciation</p>
            </div>
            <button
              onClick={() => setActivePage('analytics')}
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              Full Calculator <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  Purchase Price (₹{calcPrice} Lakhs)
                </label>
                <input
                  type="range"
                  min="30"
                  max="300"
                  step="5"
                  value={calcPrice}
                  onChange={(e) => setCalcPrice(Number(e.target.value))}
                  className="w-full accent-brand-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  Expected Rent (₹{calcRent.toLocaleString('en-IN')}/month)
                </label>
                <input
                  type="range"
                  min="10000"
                  max="120000"
                  step="2000"
                  value={calcRent}
                  onChange={(e) => setCalcRent(Number(e.target.value))}
                  className="w-full accent-brand-500"
                />
              </div>
            </div>

            {/* Live Yield & 5-yr growth output */}
            <div className="p-4 rounded-2xl bg-white dark:bg-navy-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Gross Rental Yield:</span>
                <span className="text-base font-black text-emerald-500">{calcYield.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between items-center text-xs py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Est. 5-Yr Future Value (8% CAGR):</span>
                <span className="text-base font-black text-brand-500">{formatCurrency(calc5YrValue)}</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1">
                <span className="text-slate-500">5-Yr Total Profit Est:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(calc5YrValue - calcPrice + (calcRent * 12 * 5 / 100000))}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Advisor Prompt Box */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between bg-gradient-to-br from-indigo-900/40 via-navy-900 to-purple-900/40 border border-indigo-500/30 text-white">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-3">
              <Bot className="w-6 h-6 text-cyan-300" />
            </div>
            <h3 className="text-base font-bold">Ask ESTATELQ AI Advisor</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Get instant answers on property yields, buy vs rent analysis, tax rules, and neighborhood comparisons.
            </p>
          </div>

          <button
            onClick={() => setActivePage('chat')}
            className="w-full mt-4 py-3 rounded-xl bg-white text-navy-900 font-black text-xs hover:bg-slate-100 transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Start Conversational Advisory</span>
          </button>
        </div>
      </div>

      {/* 5. Recommended Properties Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500" />
              Recommended Properties For You
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selected by cosine matching based on optimal investment yield and risk score.
            </p>
          </div>
          <button
            onClick={() => setActivePage('recommendations')}
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
          >
            Custom Matchmaker <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommended.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              onSelect={onSelectProperty}
              isComparing={compareList.some((p) => p.id === prop.id)}
              onToggleCompare={onToggleCompare}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
