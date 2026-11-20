
import React, { useState } from 'react';

const API_BASE_URL = 'http://127.0.0.1:8000';

const formatINR = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return '—';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(number);
};

async function postJSON(endpoint, payload) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`${endpoint} failed (${response.status}): ${message}`);
  }

  return response.json();
}

function InputField({ label, value, onChange, min, max, step = '1' }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-400">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(event.target.value)}
        required
        className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-indigo-500"
      />
    </label>
  );
}

function ResultCard({ label, value, color, detail }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-xs font-semibold text-slate-400">{label}</p>
      <p className={`mt-2 break-words text-2xl font-black ${color}`}>
        {value}
      </p>
      {detail && <p className="mt-2 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-800 py-3 last:border-b-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
    </div>
  );
}

export default function AnalyticsPage() {
  const [purchasePrice, setPurchasePrice] = useState(85);
  const [monthlyRent, setMonthlyRent] = useState(28000);
  const [vacancyRate, setVacancyRate] = useState(5);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [holdingYears, setHoldingYears] = useState(5);
  const [growthRate, setGrowthRate] = useState(8);
  const [annualMaintenance, setAnnualMaintenance] = useState(24000);

  const [analysis, setAnalysis] = useState(null);
  const [futurePriceData, setFuturePriceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [futureError, setFutureError] = useState('');

  const runAnalysis = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError('');
    setFutureError('');
    setAnalysis(null);
    setFuturePriceData(null);

    try {
      // First, calculate the investment analysis.
      const investmentResult = await postJSON('/investment-analysis', {
        property_price: Number(purchasePrice),
        monthly_rent: Number(monthlyRent),
        vacancy_rate_percent: Number(vacancyRate),
        down_payment_percent: Number(downPaymentPct),
        loan_interest_rate: Number(interestRate),
        loan_tenure_years: Number(tenureYears),
        holding_period_years: Number(holdingYears),
        expected_appreciation_rate: Number(growthRate),
        annual_maintenance_tax: Number(annualMaintenance),
      });

      setAnalysis(investmentResult);

      // Calculate future property values separately.
      try {
        const futureResult = await postJSON('/future-price', {
          current_price: Number(purchasePrice),
          annual_growth_rate: Number(growthRate),
          years_list: [1, 3, 5, 7, 10],
        });

        setFuturePriceData(futureResult);
      } catch (futureErr) {
        console.error('Future-price request failed:', futureErr);
        setFutureError(futureErr.message);
      }
    } catch (err) {
      console.error('Investment-analysis request failed:', err);
      setError(err.message || 'Unable to calculate investment analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        <header>
          <h1 className="text-3xl font-black">ROI Analytics</h1>
          <p className="mt-2 text-slate-400">
            Analyze rental income, mortgage costs and property growth.
          </p>
        </header>

        {/* Investment input form */}
        <form
          onSubmit={runAnalysis}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <h2 className="mb-5 text-xl font-bold">
            Investment Parameters
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <InputField
              label="Property Price (₹ lakh)"
              value={purchasePrice}
              onChange={setPurchasePrice}
              min="1"
            />

            <InputField
              label="Monthly Rent (₹)"
              value={monthlyRent}
              onChange={setMonthlyRent}
              min="0"
            />

            <InputField
              label="Vacancy Rate (%)"
              value={vacancyRate}
              onChange={setVacancyRate}
              min="0"
              max="50"
            />

            <InputField
              label="Down Payment (%)"
              value={downPaymentPct}
              onChange={setDownPaymentPct}
              min="0"
              max="100"
            />

            <InputField
              label="Loan Interest Rate (%)"
              value={interestRate}
              onChange={setInterestRate}
              min="1"
              max="20"
              step="0.1"
            />

            <InputField
              label="Loan Tenure (years)"
              value={tenureYears}
              onChange={setTenureYears}
              min="1"
              max="30"
            />

            <InputField
              label="Holding Period (years)"
              value={holdingYears}
              onChange={setHoldingYears}
              min="1"
              max="25"
            />

            <InputField
              label="Expected Appreciation (%)"
              value={growthRate}
              onChange={setGrowthRate}
              min="0"
              max="30"
              step="0.1"
            />

            <InputField
              label="Annual Maintenance & Tax (₹)"
              value={annualMaintenance}
              onChange={setAnnualMaintenance}
              min="0"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-bold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Calculating...' : 'Calculate Investment Analysis'}
          </button>

          {error && (
            <p className="mt-4 break-words rounded-lg bg-red-950 p-3 text-sm text-red-300">
              {error}
            </p>
          )}
        </form>

        {/* Investment results */}
        {analysis && (
          <section className="space-y-6">
            <h2 className="text-2xl font-black">Investment Results</h2>

            {/* Result cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <ResultCard
                label="Monthly Rent"
                value={`${formatINR(monthlyRent)}/month`}
                color="text-emerald-400"
              />

              <ResultCard
                label="Monthly Mortgage EMI"
                value={formatINR(analysis.monthly_emi_inr)}
                color="text-rose-400"
                detail={`Loan Principal: ₹${analysis.loan_amount_lakhs} lakh`}
              />

              <ResultCard
                label="Net Rental Yield"
                value={`${Number(analysis.net_rental_yield_percent).toFixed(2)}%`}
                color="text-sky-400"
              />

              <ResultCard
                label="Estimated ROI on Net Cash Invested"
                value={`${Number(analysis.estimated_roi_percent).toFixed(2)}%`}
                color="text-indigo-400"
                detail="Projected profit relative to cash invested after rental income."
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

              {/* Investment overview */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h3 className="mb-4 text-lg font-bold">
                  Investment Overview
                </h3>

                <DetailRow
                  label="Purchase Price"
                  value={`₹${analysis.purchase_price_lakhs} lakh`}
                />

                <DetailRow
                  label="Down Payment"
                  value={`₹${analysis.down_payment_lakhs} lakh`}
                />

                <DetailRow
                  label="Loan Amount"
                  value={`₹${analysis.loan_amount_lakhs} lakh`}
                />

                <DetailRow
                  label="Gross Rental Yield"
                  value={`${analysis.gross_rental_yield_percent}%`}
                />

                <DetailRow
                  label="Net Rental Yield"
                  value={`${analysis.net_rental_yield_percent}%`}
                />

                <DetailRow
                  label="Future Property Value"
                  value={`₹${analysis.future_property_value_lakhs} lakh`}
                />

                <DetailRow
                  label="Total Projected Profit"
                  value={`₹${analysis.total_profit_lakhs} lakh`}
                />

                <div className="mt-5 rounded-xl bg-slate-800 p-4">
                  <p className="font-semibold">
                    Risk Level: {analysis.investment_risk_level}
                  </p>

                  <p className="mt-2 text-sm text-slate-300">
                    {analysis.risk_explanation}
                  </p>
                </div>
              </section>

              {/* Future property value */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h3 className="mb-4 text-lg font-bold">
                  Future Property Value
                </h3>

                {futureError && (
                  <p className="mb-3 break-words text-sm text-amber-300">
                    Future-price projections are unavailable: {futureError}
                  </p>
                )}

                {futurePriceData?.predictions?.length > 0 ? (
                  <>
                    <p className="mb-3 text-sm text-slate-400">
                      Estimated future property values based on your selected growth rate.
                    </p>

                    <div className="space-y-3">
                      {futurePriceData.predictions.map((item) => (
                        <DetailRow
                          key={item.years}
                          label={`After ${item.years} year${item.years === 1 ? '' : 's'}`}
                          value={`₹${Number(item.future_value).toFixed(2)} lakh`}
                        />
                      ))}
                    </div>

                    <div className="mt-5 border-t border-slate-700 pt-4">
                      <p className="mb-3 font-semibold">
                        Five-year scenarios
                      </p>

                      <DetailRow
                        label="Conservative"
                        value={`₹${Number(futurePriceData.conservative_5yr).toFixed(2)} lakh`}
                      />

                      <DetailRow
                        label="Moderate"
                        value={`₹${Number(futurePriceData.moderate_5yr).toFixed(2)} lakh`}
                      />

                      <DetailRow
                        label="Aggressive"
                        value={`₹${Number(futurePriceData.aggressive_5yr).toFixed(2)} lakh`}
                      />
                    </div>
                  </>
                ) : (
                  !futureError && (
                    <p className="text-sm text-slate-400">
                      Future-value projections will appear when the endpoint returns data.
                    </p>
                  )
                )}
              </section>
            </div>

            {/* Yearly cashflow projections */}
            {Array.isArray(analysis.yearly_projections) &&
              analysis.yearly_projections.length > 0 && (
                <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h3 className="mb-4 text-lg font-bold">
                    Yearly Cashflow Projections
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-700 text-slate-400">
                        <tr>
                          <th className="p-3">Year</th>
                          <th className="p-3">Property Value</th>
                          <th className="p-3">Annual Rent</th>
                          <th className="p-3">Annual EMI</th>
                          <th className="p-3">Net Cashflow</th>
                          <th className="p-3">Equity</th>
                          <th className="p-3">Cumulative Profit</th>
                        </tr>
                      </thead>

                      <tbody>
                        {analysis.yearly_projections.map((item) => (
                          <tr
                            key={item.year}
                            className="border-b border-slate-800"
                          >
                            <td className="p-3">{item.year}</td>
                            <td className="p-3">₹{item.property_value}L</td>
                            <td className="p-3">
                              {formatINR(item.annual_rent)}
                            </td>
                            <td className="p-3">
                              {formatINR(item.annual_emi)}
                            </td>
                            <td className="p-3">
                              {formatINR(item.net_cashflow)}
                            </td>
                            <td className="p-3">
                              ₹{item.equity_accumulated}L
                            </td>
                            <td className="p-3">
                              ₹{item.cumulative_profit}L
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
          </section>
        )}
      </div>
    </main>
  );
}
