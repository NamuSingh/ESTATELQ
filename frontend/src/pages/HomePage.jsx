import React, { useEffect, useState } from 'react';

import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Calculator,
  ShieldCheck,
  Brain,
  MapPin,
  Search,
  Star,
  Layers,
  BarChart3,
  Bot,
  CheckCircle2,
  ChevronRight,
  Building
} from 'lucide-react';

import { api } from '../api/client';

import { PropertyCard } from '../components/PropertyCard';

import {
  formatCurrency,
  formatPercent
} from '../utils/formatters';


export function HomePage({
  setActivePage,
  onSelectProperty,
  compareList,
  onToggleCompare
}) {

  // =========================================================
  // MARKET DATA
  // =========================================================

  const [stats, setStats] = useState(null);

  const [featuredProps, setFeaturedProps] = useState([]);


  // =========================================================
  // QUICK VALUATION STATE
  // =========================================================

  const [quickLocations, setQuickLocations] = useState([]);

  const [quickLocationsLoading, setQuickLocationsLoading] =
    useState(true);

  const [quickLocation, setQuickLocation] =
    useState('Baner');

  const [quickAreaType, setQuickAreaType] =
    useState('Super built-up  Area');

  const [quickSqft, setQuickSqft] =
    useState(1200);

  const [quickBhk, setQuickBhk] =
    useState(2);

  const [quickPred, setQuickPred] =
    useState(null);

  const [predicting, setPredicting] =
    useState(false);


  // =========================================================
  // LOAD MARKET DATA + FEATURED PROPERTIES
  // =========================================================

  useEffect(() => {

    api
      .getMarketStats()
      .then((data) => {
        setStats(data);
      })
      .catch((err) => {
        console.error(
          'Failed to load market stats:',
          err
        );
      });


    api
      .getProperties({
        limit: 6,
        sort_by: 'score_desc'
      })
      .then((data) => {
        setFeaturedProps(data);
      })
      .catch((err) => {
        console.error(
          'Failed to load featured properties:',
          err
        );
      });

  }, []);


  // =========================================================
  // LOAD ML-SUPPORTED LOCATIONS
  // =========================================================

  useEffect(() => {

    const loadQuickLocations = async () => {

      try {

        const supportedLocations =
          await api.getSupportedLocations();

        const nextLocations =
          Array.isArray(supportedLocations)
            ? supportedLocations
            : [];

        setQuickLocations(nextLocations);

        if (nextLocations.length > 0) {

          if (
            !nextLocations.includes(
              quickLocation
            )
          ) {

            setQuickLocation(
              nextLocations[0]
            );

          }

        }

      } catch (err) {

        console.error(
          'Failed to load supported locations:',
          err
        );

      } finally {

        setQuickLocationsLoading(false);

      }
    };


    loadQuickLocations();

  }, []);


  // =========================================================
  // QUICK PROPERTY PREDICTION
  // =========================================================

  const handleQuickPredict = async (e) => {

    e?.preventDefault();

    setPredicting(true);

    try {

      const res =
        await api.predictPrice({

          location: quickLocation,

          area_type: quickAreaType,

          total_sqft: Number(
            quickSqft
          ),

          bhk: Number(
            quickBhk
          ),

          bath: Number(
            quickBhk
          ),

          balcony: 1

        });

      setQuickPred(res);

    } catch (err) {

      console.error(
        'Quick prediction failed:',
        err
      );

      setQuickPred(null);

    } finally {

      setPredicting(false);

    }
  };


  return (

    <div className="space-y-20 pb-16">

      {/* =====================================================
          1. HERO SECTION
          ===================================================== */}

      <section className="relative pt-12 sm:pt-20 overflow-hidden">

        {/* Glow backdrop effects */}

        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-r from-brand-600/20 via-purple-600/20 to-cyan-500/20 blur-[120px] rounded-full pointer-events-none" />


        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">

          {/* Top Pill */}

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 dark:bg-brand-950/60 border border-brand-500/30 text-brand-600 dark:text-brand-300 text-xs font-bold mb-8 backdrop-blur-md shadow-sm">

            <Sparkles className="w-3.5 h-3.5 text-brand-500" />

            <span>
              Next-Generation AI Real Estate Valuation & Investment Intelligence
            </span>

          </div>


          {/* Main Headline */}

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-6">

            Find Smarter Real Estate
            <br />

            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 via-indigo-500 to-accent-purple">

              Investments with AI

            </span>

          </h1>


          {/* Subheading */}

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-10">

            Analyze properties, predict prices, calculate ROI, and discover the best investment opportunities using Artificial Intelligence.

          </p>


          {/* Hero CTA Buttons */}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">

            <button
              onClick={() =>
                setActivePage('search')
              }
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-105 transition-all flex items-center justify-center gap-2"
            >

              <Search className="w-4 h-4" />

              <span>
                Explore Properties
              </span>

              <ArrowRight className="w-4 h-4" />

            </button>


            <button
              onClick={() =>
                setActivePage('predictor')
              }
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white dark:bg-navy-900 hover:bg-slate-100 dark:hover:bg-navy-800 text-slate-900 dark:text-white font-bold text-sm border border-slate-200 dark:border-slate-700 shadow-md hover:scale-105 transition-all flex items-center justify-center gap-2"
            >

              <Calculator className="w-4 h-4 text-brand-500" />

              <span>
                Predict Property Price
              </span>

            </button>


            <button
              onClick={() =>
                setActivePage('chat')
              }
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-600/10 to-purple-600/10 dark:bg-navy-900 text-indigo-600 dark:text-indigo-400 font-bold text-sm border border-indigo-500/30 hover:bg-indigo-500/20 transition-all flex items-center justify-center gap-2"
            >

              <Bot className="w-4 h-4" />

              <span>
                Ask AI Advisor
              </span>

            </button>

          </div>


          {/* =================================================
              MARKET METRICS
              ================================================= */}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto glass-panel p-6 rounded-3xl text-left">

            {/* Average Property Price */}

            <div className="p-3 border-r border-slate-200/50 dark:border-slate-800/50 last:border-none">

              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                Average Property Price

              </div>

              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">

                {stats
                  ? `₹${stats.avg_property_price_lakhs}L`
                  : '₹118.5L'}

              </div>

              <div className="text-[11px] text-brand-500 font-semibold mt-0.5">

                ₹
                {stats?.avg_price_per_sqft
                  ?.toLocaleString('en-IN') ||
                  '8,450'}
                /sq.ft

              </div>

            </div>


            {/* Best Investment Location */}

            <div className="p-3 border-r border-slate-200/50 dark:border-slate-800/50 last:border-none">

              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                Top Investment Corridor

              </div>

              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">

                {stats?.best_investment_location ||
                  'Baner'}

              </div>

              <div className="text-[11px] text-emerald-500 font-semibold mt-0.5">

                Score:
                {' '}
                {stats?.best_investment_score ||
                  '93'}
                /100

              </div>

            </div>


            {/* Highest Rental Yield */}

            <div className="p-3 border-r border-slate-200/50 dark:border-slate-800/50 last:border-none">

              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                Highest Rental Yield

              </div>

              <div className="text-2xl font-black text-emerald-500 mt-1">

                {stats
                  ? `${stats.highest_yield_percent}%`
                  : '4.6%'}

              </div>

              <div className="text-[11px] text-slate-400 font-semibold mt-0.5">

                📍
                {' '}
                {stats?.highest_yield_location ||
                  'Hinjewadi'}

              </div>

            </div>


            {/* Properties */}

            <div className="p-3">

              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                Active Properties Analyzed

              </div>

              <div className="text-2xl font-black text-brand-600 dark:text-brand-400 mt-1">

                {stats
                  ? stats.total_properties
                  : 350}

              </div>

              <div className="text-[11px] text-indigo-500 font-semibold mt-0.5">

                ML-supported location coverage

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          2. INTERACTIVE INSTANT AI VALUATION SANDBOX
          ===================================================== */}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="glass-panel p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-white/90 via-slate-50/70 to-brand-50/30 dark:from-navy-900/90 dark:via-navy-900/70 dark:to-navy-950/80 border border-slate-200 dark:border-slate-800">

          <div className="max-w-3xl mb-8">

            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">

              ⚡ Instant ML Valuation Sandbox

            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">

              Estimate Property Price in Seconds

            </h2>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">

              Powered by our trained Gradient Boosting Regressor (
              <code className="font-mono text-brand-500">
                R² = 0.7074
              </code>
              ), evaluated on the cleaned property dataset.

            </p>

          </div>


          {/* Quick Prediction Form */}

          <form
            onSubmit={handleQuickPredict}
            className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end"
          >

            {/* Location */}

            <div>

              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">

                Location

              </label>

              <select
                value={quickLocation}
                onChange={(e) =>
                  setQuickLocation(
                    e.target.value
                  )
                }
                disabled={
                  quickLocationsLoading
                }
                className="w-full px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >

                {quickLocations.map(
                  (loc) => (
                    <option
                      key={loc}
                      value={loc}
                    >
                      {loc}
                    </option>
                  )
                )}

              </select>

            </div>


            {/* Area Type */}

            <div>

              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">

                Area Type

              </label>

              <select
                value={quickAreaType}
                onChange={(e) =>
                  setQuickAreaType(
                    e.target.value
                  )
                }
                className="w-full px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >

                <option value="Super built-up  Area">
                  Super built-up Area
                </option>

                <option value="Built-up  Area">
                  Built-up Area
                </option>

                <option value="Plot  Area">
                  Plot Area
                </option>

                <option value="Carpet  Area">
                  Carpet Area
                </option>

              </select>

            </div>


            {/* Total Area */}

            <div>

              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">

                Total Area (sq.ft)

              </label>

              <input
                type="number"
                min="400"
                max="6000"
                step="50"
                value={quickSqft}
                onChange={(e) =>
                  setQuickSqft(
                    e.target.value
                  )
                }
                className="w-full px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              />

            </div>


            {/* BHK */}

            <div>

              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">

                Bedrooms (BHK)

              </label>

              <select
                value={quickBhk}
                onChange={(e) =>
                  setQuickBhk(
                    Number(e.target.value)
                  )
                }
                className="w-full px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >

                <option value={1}>
                  1 BHK
                </option>

                <option value={2}>
                  2 BHK
                </option>

                <option value={3}>
                  3 BHK
                </option>

                <option value={4}>
                  4 BHK
                </option>

                <option value={5}>
                  5 BHK
                </option>

              </select>

            </div>


            {/* Calculate Button */}

            <div>

              <button
                type="submit"
                disabled={
                  predicting ||
                  quickLocationsLoading
                }
                className="w-full py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-brand-500/30 transition-all flex items-center justify-center gap-2"
              >

                <Calculator className="w-4 h-4" />

                <span>

                  {predicting
                    ? 'Computing...'
                    : 'Calculate Valuation'}

                </span>

              </button>

            </div>

          </form>


          {/* Quick Result */}

          {quickPred && (

            <div className="mt-6 p-4 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fadeIn">

              <div className="flex items-center gap-3">

                <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black text-lg shadow-lg">

                  ₹

                </div>

                <div>

                  <div className="text-xs text-brand-600 dark:text-brand-300 font-semibold">

                    Estimated ML Valuation for
                    {' '}
                    {quickBhk}
                    {' '}
                    BHK in
                    {' '}
                    {quickLocation}

                  </div>

                  <div className="text-2xl font-black text-slate-900 dark:text-white">

                    ₹
                    {quickPred.predicted_price}
                    {' '}
                    Lakhs

                    <span className="text-xs font-normal text-slate-500 ml-2">

                      (
                      ₹
                      {quickPred.price_per_sqft?.toLocaleString(
                        'en-IN'
                      )}
                      /sq.ft)

                    </span>

                  </div>

                </div>

              </div>


              <div className="flex items-center gap-3">

                <div className="text-right text-xs">

                  <div className="text-slate-400">
                    Empirical Error Range
                  </div>

                  <div className="font-bold text-slate-900 dark:text-white">

                    ₹
                    {quickPred.price_range?.min_price}
                    L – ₹
                    {quickPred.price_range?.max_price}
                    L

                  </div>

                </div>


                <button
                  type="button"
                  onClick={() =>
                    setActivePage(
                      'predictor'
                    )
                  }
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-md transition-all flex items-center gap-1.5"
                >

                  <span>
                    Deep-Dive ML Page
                  </span>

                  <ChevronRight className="w-3.5 h-3.5" />

                </button>

              </div>

            </div>

          )}

        </div>

      </section>


      {/* =====================================================
          3. SIX AI PILLARS SHOWCASE
          ===================================================== */}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center max-w-3xl mx-auto mb-14">

          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">

            Institutional Real Estate Tech

          </span>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">

            Complete AI Real Estate Ecosystem

          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">

            Six synchronized AI & data engines designed for buyers, property funds, and individual investors.

          </p>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* 1. ML Price Prediction */}

          <div
            onClick={() =>
              setActivePage(
                'predictor'
              )
            }
            className="group glass-card p-6 rounded-3xl cursor-pointer hover:border-brand-500/50 hover:-translate-y-1 transition-all"
          >

            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">

              <Calculator className="w-6 h-6" />

            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">

              1. ML Price Prediction

            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">

              Trained regression models evaluated on the cleaned property dataset, with Gradient Boosting selected for the production valuation pipeline.

            </p>

          </div>


          {/* 2. Generative RAG AI Advisor */}

          <div
            onClick={() =>
              setActivePage(
                'chat'
              )
            }
            className="group glass-card p-6 rounded-3xl cursor-pointer hover:border-brand-500/50 hover:-translate-y-1 transition-all"
          >

            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">

              <Bot className="w-6 h-6" />

            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">

              2. Generative RAG AI Advisor

            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">

              Conversational advisor backed by vector retrieval (FAISS) across tax laws, infrastructure updates, Buy vs Rent frameworks, and live listings.

            </p>

          </div>


          {/* 3. Cosine Matchmaker */}

          <div
            onClick={() =>
              setActivePage(
                'recommendations'
              )
            }
            className="group glass-card p-6 rounded-3xl cursor-pointer hover:border-brand-500/50 hover:-translate-y-1 transition-all"
          >

            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">

              <Sparkles className="w-6 h-6" />

            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">

              3. Cosine Matchmaker

            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">

              Content-based recommendation engine scoring vector similarity across budget, yields, configurations, and personal living preferences.

            </p>

          </div>


          {/* 4. Location Intelligence */}

          <div
            onClick={() =>
              setActivePage(
                'locations'
              )
            }
            className="group glass-card p-6 rounded-3xl cursor-pointer hover:border-brand-500/50 hover:-translate-y-1 transition-all"
          >

            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">

              <MapPin className="w-6 h-6" />

            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">

              4. Location Intelligence 360°

            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">

              Location profiles with infrastructure, accessibility, rental demand, and investment indicators for supported Pune micro-markets.

            </p>

          </div>


          {/* 5. Financial Analytics */}

          <div
            onClick={() =>
              setActivePage(
                'analytics'
              )
            }
            className="group glass-card p-6 rounded-3xl cursor-pointer hover:border-brand-500/50 hover:-translate-y-1 transition-all"
          >

            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">

              <TrendingUp className="w-6 h-6" />

            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">

              5. 10-Year Compounding Analytics

            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">

              Multi-year cashflow projections, loan amortization, net rental yields, and compounding future value curves.

            </p>

          </div>


          {/* 6. Geospatial Map Explorer */}

          <div
            onClick={() =>
              setActivePage(
                'map'
              )
            }
            className="group glass-card p-6 rounded-3xl cursor-pointer hover:border-brand-500/50 hover:-translate-y-1 transition-all"
          >

            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">

              <Layers className="w-6 h-6" />

            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">

              6. Geospatial Map Explorer

            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">

              Interactive map-based exploration using geographic coordinates and location intelligence to inspect Pune real-estate micro-markets.

            </p>

          </div>

        </div>

      </section>


      {/* =====================================================
          4. TOP RATED INVESTMENT PROPERTIES
          ===================================================== */}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">

          <div>

            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">

              Curated Opportunities

            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">

              Top Ranked Investment Deals

            </h2>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">

              Properties scoring 8.8+/10 on our multi-factor financial algorithm.

            </p>

          </div>


          <button
            onClick={() =>
              setActivePage(
                'search'
              )
            }
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 hover:bg-brand-500 hover:text-white transition-all flex items-center gap-1.5"
          >

            <span>
              View All Properties
            </span>

            <ArrowRight className="w-3.5 h-3.5" />

          </button>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {featuredProps.map(
            (prop) => (

              <PropertyCard
                key={prop.id}
                property={prop}
                onSelect={
                  onSelectProperty
                }
                isComparing={
                  compareList.some(
                    (p) =>
                      p.id === prop.id
                  )
                }
                onToggleCompare={
                  onToggleCompare
                }
              />

            )
          )}

        </div>

      </section>

    </div>

  );
}