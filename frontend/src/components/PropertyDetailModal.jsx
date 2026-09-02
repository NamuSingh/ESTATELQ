import React, { useState } from 'react';
import {
  X, MapPin, Bed, Bath, Maximize2, Shield, TrendingUp,
  Sparkles, CheckCircle2, Compass, Building, Calendar,
  DollarSign, Calculator, Train, Briefcase, GraduationCap,
  HeartPulse, ShoppingBag, ArrowRight
} from 'lucide-react';
import { formatCurrency, formatSqft, formatINR } from '../utils/formatters';
import { InvestmentScoreBadge, RiskBadge } from './InvestmentScoreBadge';

export function PropertyDetailModal({ property, onClose, onNavigateToPredictor }) {
  if (!property) return null;

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'financials' | 'connectivity'
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [loanTenure, setLoanTenure] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);

  // Quick mortgage calculation
  const totalInr = property.price * 100000;
  const downPaymentInr = totalInr * (downPaymentPct / 100);
  const loanInr = totalInr - downPaymentInr;
  const monthlyRate = (interestRate / 100) / 12;
  const months = loanTenure * 12;
  const emi = loanInr > 0 ? (loanInr * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1) : 0;
  const annualRent = property.expected_monthly_rent * 12;
  const netAnnualCashflow = annualRent - (emi * 12) - 24000;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header Bar */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden shrink-0">
          <img
            src={property.image_url}
            alt={property.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-black/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/80 backdrop-blur-md transition-colors z-20"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Floating Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-600 text-white shadow-lg">
              {property.property_type}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md">
              {property.possession_status}
            </span>
          </div>

          {/* Header Title Info */}
          <div className="absolute bottom-4 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium mb-1">
                <MapPin className="w-4 h-4 text-brand-400" />
                <span>{property.location}, Pune</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black">{property.name}</h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl sm:text-3xl font-black text-white">
                  {formatCurrency(property.price)}
                </div>
                <div className="text-xs text-slate-300">
                  ₹{property.price_per_sqft?.toLocaleString('en-IN')}/sq.ft
                </div>
              </div>
              <InvestmentScoreBadge score={property.investment_score} size="lg" />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/80 px-6 shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Overview & Specs
          </button>
          <button
            onClick={() => setActiveTab('financials')}
            className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'financials'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Mortgage & ROI Simulator
          </button>
          <button
            onClick={() => setActiveTab('connectivity')}
            className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'connectivity'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Location Intelligence & Transit
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* AI Insight Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-500/10 via-purple-500/10 to-brand-500/5 border border-brand-500/30">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-brand-500/20 text-brand-600 dark:text-brand-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
                  ESTATELQ AI Investment Thesis
                </h4>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {property.ai_insight || 'High rental yield and solid capital appreciation profile in high growth tech hub.'}
                </p>
              </div>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Key Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <Bed className="w-3.5 h-3.5 text-brand-500" /> Configuration
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {property.bhk} BHK, {property.bath} Bath
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <Maximize2 className="w-3.5 h-3.5 text-brand-500" /> Super Built-up
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {formatSqft(property.total_sqft)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Expected Rent
                  </div>
                  <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{property.expected_monthly_rent?.toLocaleString('en-IN')}/mo
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-brand-500" /> Risk Profile
                  </div>
                  <RiskBadge level={property.risk_level} score={property.risk_score} />
                </div>
              </div>

              {/* Additional Property Facts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-navy-950/40 border border-slate-100 dark:border-slate-800/60">
                  <span className="text-slate-400 block mb-0.5">Floor Level</span>
                  <span className="font-semibold">{property.floor} of {property.total_floors} Floors</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-navy-950/40 border border-slate-100 dark:border-slate-800/60">
                  <span className="text-slate-400 block mb-0.5">Vastu / Facing</span>
                  <span className="font-semibold">{property.facing} Facing</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-navy-950/40 border border-slate-100 dark:border-slate-800/60">
                  <span className="text-slate-400 block mb-0.5">Property Age</span>
                  <span className="font-semibold">{property.age_years === 0 ? 'Under Construction' : `${property.age_years} Years`}</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-navy-950/40 border border-slate-100 dark:border-slate-800/60">
                  <span className="text-slate-400 block mb-0.5">Location Score</span>
                  <span className="font-semibold">{property.location_score}/100</span>
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                  <Building className="w-4 h-4 text-brand-500" />
                  Premium Society Amenities
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(property.amenities || []).map((amenity, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-navy-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'financials' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Inputs */}
                <div className="space-y-4 p-5 rounded-2xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-brand-500" />
                    Financing Assumptions
                  </h4>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>Down Payment ({downPaymentPct}%)</span>
                      <span className="font-bold">{formatINR(downPaymentInr)}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="80"
                      step="5"
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                      className="w-full accent-brand-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>Loan Tenure ({loanTenure} Years)</span>
                      <span className="font-bold">{loanTenure * 12} Months</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="30"
                      step="1"
                      value={loanTenure}
                      onChange={(e) => setLoanTenure(Number(e.target.value))}
                      className="w-full accent-brand-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>Home Loan Interest Rate ({interestRate}%)</span>
                      <span className="font-bold">SBI / HDFC benchmark</span>
                    </div>
                    <input
                      type="range"
                      min="6.5"
                      max="12.0"
                      step="0.1"
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full accent-brand-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Live Calculated Output */}
                <div className="p-5 rounded-2xl bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-800/50 flex flex-col justify-between">
                  <h4 className="text-sm font-bold text-brand-900 dark:text-brand-300 mb-3">
                    Projected Cashflow & EMI
                  </h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-brand-200/50 dark:border-brand-800/30">
                      <span className="text-slate-500 dark:text-slate-400">Total Property Cost</span>
                      <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(property.price)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-brand-200/50 dark:border-brand-800/30">
                      <span className="text-slate-500 dark:text-slate-400">Loan Amount (Principal)</span>
                      <span className="font-bold text-slate-900 dark:text-white">{formatINR(loanInr)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-brand-200/50 dark:border-brand-800/30">
                      <span className="text-slate-500 dark:text-slate-400">Monthly EMI</span>
                      <span className="font-bold text-rose-500">{formatINR(emi)}/mo</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-brand-200/50 dark:border-brand-800/30">
                      <span className="text-slate-500 dark:text-slate-400">Expected Rental Income</span>
                      <span className="font-bold text-emerald-500">+{formatINR(property.expected_monthly_rent)}/mo</span>
                    </div>
                    <div className="flex justify-between py-2 bg-brand-500/10 px-2.5 rounded-lg">
                      <span className="font-semibold text-brand-900 dark:text-brand-300">Gross Rental Yield</span>
                      <span className="font-black text-brand-600 dark:text-brand-400">{property.rental_yield}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'connectivity' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                Distance to Key Hotspots & Employment Hubs
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Train className="w-4 h-4 text-brand-500" />
                    <span className="font-medium">Metro Station</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {property.nearby_amenities?.metro_station_km || 1.2} km
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="w-4 h-4 text-brand-500" />
                    <span className="font-medium">IT Park / SEZ Hub</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {property.nearby_amenities?.it_park_km || 2.4} km
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-4 h-4 text-brand-500" />
                    <span className="font-medium">Top International School</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {property.nearby_amenities?.top_school_km || 0.8} km
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <HeartPulse className="w-4 h-4 text-brand-500" />
                    <span className="font-medium">Multi-specialty Hospital</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {property.nearby_amenities?.hospital_km || 1.5} km
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between sm:col-span-2">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-4 h-4 text-brand-500" />
                    <span className="font-medium">Shopping Mall & High Street</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {property.nearby_amenities?.shopping_mall_km || 2.1} km
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/80 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            ID: <span className="font-mono text-slate-700 dark:text-slate-300">{property.id}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-800 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                if (onNavigateToPredictor) {
                  onNavigateToPredictor(property);
                }
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 transition-all flex items-center gap-2"
            >
              <span>Predict Custom Valuation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
