import React from 'react';
import { MapPin, Bed, Bath, Maximize2, TrendingUp, Check, Plus, Sparkles, ArrowRight } from 'lucide-react';
import { formatCurrency, formatSqft, formatINR } from '../utils/formatters';
import { InvestmentScoreBadge, RiskBadge } from './InvestmentScoreBadge';

export function PropertyCard({
  property,
  onSelect,
  isComparing = false,
  onToggleCompare,
  showCompare = true
}) {
  if (!property) return null;

  return (
    <div className="group glass-card rounded-2xl overflow-hidden hover:shadow-2xl hover:border-brand-500/50 transition-all duration-300 flex flex-col justify-between relative bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800">
      {/* Top Image Banner */}
      <div className="relative h-52 overflow-hidden cursor-pointer" onClick={() => onSelect && onSelect(property)}>
        <img
          src={property.image_url}
          alt={property.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-brand-600/90 text-white backdrop-blur-md shadow-md">
            {property.property_type || 'Apartment'}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-black/60 text-slate-200 backdrop-blur-md">
            {property.possession_status || 'Ready to Move'}
          </span>
        </div>

        {/* Investment Score Badge Top-Right */}
        <div className="absolute top-3 right-3">
          <InvestmentScoreBadge score={property.investment_score} />
        </div>

        {/* Bottom Image Info */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <div className="text-xl font-bold text-white tracking-tight drop-shadow-md">
              {formatCurrency(property.price)}
            </div>
            <div className="text-xs text-slate-300 font-medium">
              ₹{property.price_per_sqft?.toLocaleString('en-IN') || 0}/sq.ft
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-500/90 text-white backdrop-blur-sm">
              <TrendingUp className="w-3 h-3" />
              {property.rental_yield}% Yield
            </span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Title */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            <span className="truncate">{property.location}, Pune</span>
          </div>

          <h3
            onClick={() => onSelect && onSelect(property)}
            className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-500 transition-colors line-clamp-1 cursor-pointer"
            title={property.name}
          >
            {property.name}
          </h3>

          {/* Quick Specs Pill Row */}
          <div className="grid grid-cols-3 gap-2 my-3.5 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-100 dark:border-slate-800/80 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Bed className="w-3.5 h-3.5 text-brand-500" />
              <span>{property.bhk} BHK</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Bath className="w-3.5 h-3.5 text-brand-500" />
              <span>{property.bath} Bath</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Maximize2 className="w-3.5 h-3.5 text-brand-500" />
              <span>{formatSqft(property.total_sqft)}</span>
            </div>
          </div>

          {/* AI Insight Summary */}
          {property.ai_insight && (
            <div className="p-2.5 rounded-lg bg-brand-50/70 dark:bg-brand-950/30 border border-brand-200/50 dark:border-brand-800/40 text-xs text-brand-900 dark:text-brand-200 mb-3.5">
              <div className="flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                <p className="line-clamp-2 leading-relaxed opacity-90">
                  {property.ai_insight.replace('🏆 AI Insight: ', '')}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
          {showCompare && (
            <button
              onClick={() => onToggleCompare && onToggleCompare(property)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isComparing
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
              }`}
            >
              {isComparing ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{isComparing ? 'Comparing' : 'Compare'}</span>
            </button>
          )}

          <button
            onClick={() => onSelect && onSelect(property)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-500/10 text-brand-600 dark:text-brand-400 hover:bg-brand-500 hover:text-white transition-all ml-auto"
          >
            <span>View Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
