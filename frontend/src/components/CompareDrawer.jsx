import React from 'react';
import { X, Scale, ArrowRight, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function CompareDrawer({
  selectedProperties,
  onRemove,
  onClear,
  onCompareNow
}) {
  if (!selectedProperties || selectedProperties.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-2xl bg-white/95 dark:bg-navy-900/95 backdrop-blur-xl border border-brand-500/40 shadow-2xl rounded-2xl p-4 animate-slideUp">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-brand-500/20 text-brand-600 dark:text-brand-400">
            <Scale className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Compare Tray ({selectedProperties.length}/4)
          </span>
        </div>
        <button
          onClick={onClear}
          className="text-xs text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          Clear all
        </button>
      </div>

      <div className="flex items-center gap-3">
        {/* Thumbnails */}
        <div className="flex-1 flex gap-2 overflow-x-auto pb-1">
          {selectedProperties.map((p) => (
            <div
              key={p.id}
              className="relative shrink-0 flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-xs"
            >
              <img
                src={p.image_url}
                alt={p.name}
                className="w-8 h-8 rounded-lg object-cover"
              />
              <div className="max-w-[100px]">
                <div className="font-semibold text-slate-900 dark:text-white truncate text-[11px]">{p.location}</div>
                <div className="text-[10px] text-brand-600 dark:text-brand-400 font-bold">{formatCurrency(p.price)}</div>
              </div>
              <button
                onClick={() => onRemove(p.id)}
                className="p-1 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Action button */}
        <button
          onClick={onCompareNow}
          disabled={selectedProperties.length < 2}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all ${
            selectedProperties.length >= 2
              ? 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/30'
              : 'bg-slate-200 dark:bg-navy-800 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>Compare Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
