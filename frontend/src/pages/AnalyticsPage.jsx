import React, { useState, useEffect } from 'react';
import {
  TrendingUp, Calculator, ShieldCheck, DollarSign,
  Calendar, Layers, Sparkles, RefreshCw, ArrowUpRight, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, LineChart, Line
} from 'recharts';
import { api } from '../api/client';
import { formatCurrency, formatINR, formatPercent } from '../utils/formatters';
import { RiskBadge } from '../components/InvestmentScoreBadge';

export function AnalyticsPage() {
  const [purchasePrice, setPurchasePrice] = useState(85.0); // in Lakhs
  const [monthlyRent, setMonthlyRent] = useState(28000); // INR
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [holdingYears, setHoldingYears] = useState(10);
  const [growthRate, setGrowthRate] = useState(8.5); // % annual appreciation
  const [annualMaintenance, setAnnualMaintenance] = useState(24000);

  const [analysis, setAnalysis] = useState(null);
  const [futurePriceData, setFuturePriceData] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const [invRes, futureRes] = await Promise.all([
        api.analyzeInvestment({
          property_price: Number(purchasePrice),
          monthly_rent: Number(monthlyRent),
          down_payment_percent: Number(downPaymentPct),
          loan_interest_rate: Number(interestRate),
          loan_tenure_years: Number(tenureYears),
          holding_period_years: Number(holdingYears),
          expected_appreciation_rate: Number(growthRate),
          annual_maintenance_tax: Number(annualMaintenance)
        }),
        api.predictFuturePrice({
          current_price: Number(purchasePrice),
          annual_growth_rate: Number(growthRate),
          years_list: [1, 3, 5, 7, 10]
        })
      ]);
      setAnalysis(invRes);
      setFuturePriceData(futureRes);
    } catch (err) {
      console.error('Analytics calculation error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis();
  }, [purchasePrice, monthlyRent, downPaymentPct, interestRate, tenureYears, holdingYears, growthRate, annualMaintenance]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* 1. Header Banner */}
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
          <TrendingUp className="w-4 h-4" />
          <span>Institutional Financial Modeling</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          Real Estate Investment & 10-Year ROI Calculator
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Simulate multi-year cashflows, loan amortization, gross/net rental yields, and compounding future capital value.
        </p>
      </div>

      {/* 2. Interactive Input Panel */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Calculator className="w-4 h-4 text-brand-500" />
          Investment Assumptions & Capital Structure
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 text-xs">
          {/* Purchase Price */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Property Cost: <span className="text-brand-600 dark:text-brand-400">₹{purchasePrice} Lakhs</span>
            </label>
            <input
              type="range"
              min="30"
              max="400"
              step="5"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
          </div>

          {/* Monthly Rent */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Monthly Rent: <span className="text-emerald-500">₹{monthlyRent.toLocaleString('en-IN')}/mo</span>
            </label>
            <input
              type="range"
              min="10000"
              max="150000"
              step="2000"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Down Payment */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Down Payment: <span className="text-brand-600 dark:text-brand-400">{downPaymentPct}%</span> ({formatCurrency((purchasePrice * downPaymentPct) / 100)})
            </label>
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

          {/* Interest Rate */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Loan Interest Rate: <span className="text-rose-500">{interestRate}% p.a.</span>
            </label>
            <input
              type="range"
              min="6.5"
              max="13.0"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          {/* Loan Tenure */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Loan Tenure: <span className="text-slate-900 dark:text-white">{tenureYears} Years</span>
            </label>
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
          </div>

          {/* Holding Period */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Holding Horizon: <span className="text-slate-900 dark:text-white">{holdingYears} Years</span>
            </label>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={holdingYears}
              onChange={(e) => setHoldingYears(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
          </div>

          {/* Annual Appreciation Rate */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Expected CAGR: <span className="text-indigo-500">{growthRate}% per year</span>
            </label>
            <input
              type="range"
              min="2.0"
              max="15.0"
              step="0.5"
              value={growthRate}
              onChange={(e) => setGrowthRate(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {/* Annual Maintenance */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Annual Tax & Maintenance: <span className="text-slate-900 dark:text-white">₹{annualMaintenance.toLocaleString('en-IN')}/yr</span>
            </label>
            <input
              type="range"
              min="6000"
              max="80000"
              step="2000"
              value={annualMaintenance}
              onChange={(e) => setAnnualMaintenance(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 3. Output Metrics Grid */}
      {analysis && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="glass-panel p-5 rounded-2xl">
            <div className="text-xs font-semibold text-slate-400">Gross Rental Yield</div>
            <div className="text-3xl font-black text-emerald-500 mt-1">
              {analysis.gross_rental_yield_percent}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Net Yield: <span className="font-bold text-slate-700 dark:text-slate-300">{analysis.net_rental_yield_percent}%</span>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <div className="text-xs font-semibold text-slate-400">Monthly Mortgage EMI</div>
            <div className="text-3xl font-black text-rose-500 mt-1">
              {formatINR(analysis.monthly_emi_inr)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Loan Principal: ₹{analysis.loan_amount_lakhs}L
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <div className="text-xs font-semibold text-slate-400">Future Value ({holdingYears} Yrs)</div>
            <div className="text-3xl font-black text-brand-600 dark:text-brand-400 mt-1">
              {formatCurrency(analysis.future_property_value_lakhs)}
            </div>
            <div className="text-[11px] text-emerald-500 font-semibold mt-0.5">
              +₹{analysis.total_profit_lakhs}L Estimated Net Profit
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <div className="text-xs font-semibold text-slate-400">Estimated Total ROI</div>
            <div className="text-3xl font-black text-indigo-500 mt-1">
              {analysis.estimated_roi_percent}%
            </div>
            <div className="mt-1">
              <RiskBadge level={analysis.investment_risk_level} />
            </div>
          </div>
        </div>
      )}

      {/* 4. Future Property Price Prediction Compounding Line Chart */}
      {analysis?.yearly_projections && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Compounding Chart (8 cols) */}
          <div className="lg:col-span-8 glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-brand-500" />
                  Property Value & Equity Accumulation Over Time
                </h3>
                <p className="text-xs text-slate-400">
                  Formula: <code className="font-mono text-brand-500">Future Value = Present Value × (1 + Growth Rate)^Years</code>
                </p>
              </div>
              <span className="text-xs font-bold text-indigo-500 bg-indigo-500/10 px-2.5 py-1 rounded-lg">
                {growthRate}% Annual Growth
              </span>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analysis.yearly_projections} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="year" tickFormatter={(y) => `Year ${y}`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', color: '#fff' }}
                    formatter={(val, name) => [
                      `₹${val} Lakhs`,
                      name === 'property_value' ? 'Property Value' : name === 'equity_accumulated' ? 'Net Equity' : 'Cumulative Profit'
                    ]}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="property_value" stroke="#6366F1" fillOpacity={1} fill="url(#colorVal)" name="Property Value" />
                  <Area type="monotone" dataKey="equity_accumulated" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.1} name="Net Equity" />
                  <Area type="monotone" dataKey="cumulative_profit" stroke="#10B981" fillOpacity={1} fill="url(#colorProfit)" name="Cumulative Profit" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Compounding Scenario Cards (4 cols) */}
          <div className="lg:col-span-4 glass-panel p-6 sm:p-8 rounded-3xl space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-accent-purple" />
                Scenario Stress-Testing (5-Yr Projections)
              </h3>
              <p className="text-xs text-slate-400 mb-6">Evaluating conservative, base, and bullish scenarios</p>

              {futurePriceData && (
                <div className="space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between text-xs font-semibold text-slate-400">
                      <span>Conservative ({Math.max(2.0, growthRate - 2.5)}% CAGR)</span>
                      <span className="text-slate-600 dark:text-slate-300">5 Years</span>
                    </div>
                    <div className="text-lg font-black text-slate-900 dark:text-white mt-1">
                      ₹{futurePriceData.conservative_5yr} Lakhs
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-brand-500/10 border border-brand-500/30">
                    <div className="flex justify-between text-xs font-semibold text-brand-600 dark:text-brand-300">
                      <span>Moderate Base ({growthRate}% CAGR)</span>
                      <span>5 Years</span>
                    </div>
                    <div className="text-xl font-black text-brand-600 dark:text-brand-400 mt-1">
                      ₹{futurePriceData.moderate_5yr} Lakhs
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="flex justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <span>Aggressive Tech Hub ({growthRate + 3.0}% CAGR)</span>
                      <span>5 Years</span>
                    </div>
                    <div className="text-lg font-black text-emerald-500 mt-1">
                      ₹{futurePriceData.aggressive_5yr} Lakhs
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* AI Risk Commentary */}
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-navy-950/80 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-brand-500" />
                AI Risk Assessment
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {analysis.risk_explanation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
