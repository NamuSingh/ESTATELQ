export function formatCurrency(lakhs) {
  if (lakhs === undefined || lakhs === null || isNaN(lakhs)) return '₹0';
  if (lakhs >= 100) {
    const cr = lakhs / 100;
    return `₹${cr.toFixed(2)} Cr`;
  }
  return `₹${lakhs.toFixed(2)} Lakhs`;
}

export function formatINR(val) {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export function formatSqft(sqft) {
  if (!sqft) return '0 sq.ft';
  return `${Number(sqft).toLocaleString('en-IN')} sq.ft`;
}

export function formatPercent(pct, decimals = 1) {
  if (pct === undefined || pct === null || isNaN(pct)) return '0%';
  return `${Number(pct).toFixed(decimals)}%`;
}

export function getRiskColorClass(level) {
  const l = (level || '').toLowerCase();
  if (l.includes('low')) {
    return {
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      badge: 'bg-emerald-500',
      text: 'text-emerald-500'
    };
  }
  if (l.includes('medium')) {
    return {
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
      badge: 'bg-amber-500',
      text: 'text-amber-500'
    };
  }
  return {
    bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    badge: 'bg-rose-500',
    text: 'text-rose-500'
  };
}

export function getScoreGrade(score) {
  if (score >= 9.0) return { label: 'Elite Investment', color: 'text-emerald-500' };
  if (score >= 8.2) return { label: 'High Potential', color: 'text-indigo-500' };
  if (score >= 7.5) return { label: 'Solid Return', color: 'text-blue-500' };
  return { label: 'Moderate Value', color: 'text-amber-500' };
}
