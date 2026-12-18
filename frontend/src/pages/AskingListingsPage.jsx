
import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import {
  Database, RefreshCw, Search, ExternalLink,
  MapPin, Home, IndianRupee, ShieldCheck,
  Clock, AlertCircle
} from 'lucide-react';

export function AskingListingsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [supportedLocalities, setSupportedLocalities] = useState([]);
  const [localitiesWithListings, setLocalitiesWithListings] = useState(0);
  const [locality, setLocality] = useState('All');
  const [bhk, setBhk] = useState('All');
  const [verificationStatus, setVerificationStatus] = useState('All');
  
  const loadSupportedLocalities = async () => {
  try {
    const result = await api.getAskingLocalities();
    setSupportedLocalities(result.localities || []);

    const listingsResult = await api.getAskingListings({ limit: 200 });
    const localities = new Set(
      (listingsResult.listings || []).map(
        (listing) => listing.locality?.trim().toLowerCase()
      )
    );

    setLocalitiesWithListings(localities.size);
  } catch (err) {
    console.error('Unable to load supported localities:', err);
  }
};
  const loadListings = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        limit: 200,
        locality,
        bhk: bhk === 'All' ? undefined : bhk,
        verification_status:
          verificationStatus === 'All'
            ? undefined
            : verificationStatus,
      };

      const result = await api.getAskingListings(params);
      setData(result);
    } catch (err) {
      setError(err.message || 'Unable to load market listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  loadSupportedLocalities();
}, []);

useEffect(() => {
  loadListings();
}, [locality, bhk, verificationStatus]);
  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  const formatNumber = (value) =>
    new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 2,
    }).format(value);

  const statusStyle = (status) => {
    if (status === 'verified') {
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400';
    }
    if (status === 'pending') {
      return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400';
    }
    return 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-7">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-brand-500 font-bold text-xs uppercase tracking-widest mb-2">
              <Database className="w-4 h-4" />
              Source-backed property data
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Market Listings
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Explore collected Pune property asking-price listings.
            </p>
          </div>

          <button
            onClick={loadListings}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* DATA DISCLAIMER */}
        <div className="rounded-2xl border border-blue-200 dark:border-blue-500/20 bg-blue-50 dark:bg-blue-500/10 p-4">
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            About this dataset
          </p>
          <p className="text-xs leading-relaxed text-blue-700 dark:text-blue-200/80 mt-1">
            These are advertised asking prices, not confirmed transaction
            prices. The verification status is the status recorded in our
            dataset and does not independently guarantee listing accuracy.
            Price per sq.ft. is calculated using the area basis shown on
            each listing.
          </p>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Filtered Listings',
              value: data?.total ?? 0,
              icon: Database,
            },
            {
              label: 'Verified Status',
              value: data?.verified_count ?? 0,
              icon: ShieldCheck,
            },
            {
              label: 'Pending Status',
              value: data?.pending_count ?? 0,
              icon: Clock,
            },
            {
              label: 'Rejected Status',
              value: data?.rejected_count ?? 0,
              icon: AlertCircle,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">
                    {item.label}
                  </p>
                  <Icon className="w-5 h-5 text-brand-500" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-3">
                  {loading ? '—' : item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* FILTERS */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <h2 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Search className="w-4 h-4 text-brand-500" />
            Filter listings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Locality
              </label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-3 text-sm text-slate-900 dark:text-white"
              >
              <option value="All">All localities</option>
{supportedLocalities.map((name) => (
  <option key={name} value={name}>
    {name}
  </option>
))}
              </select>

              <p className="text-xs text-slate-500 mt-2">
  {supportedLocalities.length} supported localities ·{' '}
  {localitiesWithListings} with collected listings
</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                BHK
              </label>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-3 text-sm text-slate-900 dark:text-white"
              >
                <option value="All">All configurations</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} BHK</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Dataset status
              </label>
              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-3 text-sm text-slate-900 dark:text-white"
              >
                <option value="All">All statuses</option>
                <option value="verified">Verified status</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-500/10 dark:border-red-500/20 p-4 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="text-center py-16 text-slate-500">
            <RefreshCw className="w-7 h-7 animate-spin mx-auto mb-3" />
            Loading market listings...
          </div>
        )}

        {/* LISTINGS */}
        {!loading && !error && (
          <div className="space-y-4">
            {data?.listings?.length > 0 ? (
              data.listings.map((listing) => (
                <div
                  key={listing.listing_id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                          {listing.source}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusStyle(listing.verification_status)}`}>
                          {listing.verification_status} status
                        </span>
                      </div>

                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        {listing.project_name || `${listing.bhk} BHK ${listing.property_type}`}
                      </h3>

                      <p className="flex items-center gap-1.5 text-sm text-slate-500 mt-2">
                        <MapPin className="w-4 h-4" />
                        {listing.locality}, Pune
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs text-slate-500">Asking price</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                        {formatPrice(listing.asking_price_inr)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-t border-slate-100 dark:border-slate-800 mt-5 pt-5">
                    <div>
                      <p className="text-xs text-slate-500">Configuration</p>
                      <p className="font-bold text-sm mt-1 text-slate-900 dark:text-white flex items-center gap-1">
                        <Home className="w-4 h-4 text-brand-500" />
                        {listing.bhk} BHK
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Carpet area</p>
                      <p className="font-bold text-sm mt-1 text-slate-900 dark:text-white">
                        {formatNumber(listing.carpet_area_sqft)} sq.ft.
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Built-up area</p>
                      <p className="font-bold text-sm mt-1 text-slate-900 dark:text-white">
                      {listing.builtup_area_sqft
                      ? `${formatNumber(listing.builtup_area_sqft)} sq.ft.`
                            : 'Not available'}
                      </p>
                     </div>

                    <div>
                      <p className="text-xs text-slate-500">Price / sq.ft.</p>
                      <p className="font-bold text-sm mt-1 text-slate-900 dark:text-white">
                        {formatPrice(listing.price_per_sqft)}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Based on {listing.price_per_sqft_basis}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Collected on</p>
                      <p className="font-bold text-sm mt-1 text-slate-900 dark:text-white">
                        {listing.collected_at}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100 dark:border-slate-800 mt-5 pt-4">
                    <p className="text-[10px] text-slate-400">
                      Listing ID: {listing.listing_id}
                    </p>

                    <a
                      href={listing.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      View original listing
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <Database className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                <h3 className="font-bold text-slate-900 dark:text-white">
                  No listings found
                </h3>
                <p className="text-sm text-slate-500 mt-2">
                  Try changing your filters.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AskingListingsPage;
