import React from 'react';
import { Star, ShieldAlert, ShieldCheck } from 'lucide-react';
import { getRiskColorClass } from '../utils/formatters';

export function InvestmentScoreBadge({ score, size = 'md' }) {
  const isLg = size === 'lg';
  const isSm = size === 'sm';
  
  let color = 'from-emerald-500 to-teal-400 text-white shadow-emerald-500/20';
  if (score < 7.5) {
    color = 'from-amber-500 to-orange-400 text-white shadow-amber-500/20';
  } else if (score < 8.5) {
    color = 'from-indigo-600 to-violet-500 text-white shadow-indigo-500/20';
  }

  return (
    <div className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-gradient-to-r ${color} shadow-lg ${
      isLg ? 'px-4 py-1.5 text-base' : isSm ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
    }`}>
      <Star className={`${isLg ? 'w-4 h-4' : isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} fill-current`} />
      <span>{Number(score).toFixed(1)}</span>
      <span className="opacity-75 font-normal text-[10px]">/10</span>
    </div>
  );
}

export function RiskBadge({ level, score }) {
  const styles = getRiskColorClass(level);
  const isLow = (level || '').toLowerCase().includes('low');
  
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${styles.bg}`}>
      {isLow ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> : <ShieldAlert className="w-3.5 h-3.5" />}
      <span>{level}</span>
      {score !== undefined && <span className="opacity-75 font-normal">({score})</span>}
    </div>
  );
}
