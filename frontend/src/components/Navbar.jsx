import React from 'react';
import {
  Building2, LayoutDashboard, Search, Calculator, Scale,
  TrendingUp, MapPin, Sparkles, Map, MessageSquare, Sun,
  Moon, Bot, Menu, X,Database
} from 'lucide-react';

export function Navbar({
  activePage,
  setActivePage,
  isDark,
  setIsDark,
  compareCount = 0
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const NAV_LINKS = [
    { id: 'home', label: 'Home', icon: Building2 },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'asking-listings', label: 'Market Listings', icon: Database, badge: 'Source' },
    { id: 'predictor', label: 'ML Valuation', icon: Calculator, badge: 'AI' },
    { id: 'compare', label: 'Compare', icon: Scale, count: compareCount },
    { id: 'analytics', label: 'ROI Analytics', icon: TrendingUp },
    { id: 'locations', label: 'Locations 360°', icon: MapPin },
    { id: 'recommendations', label: 'Matches', icon: Sparkles, badge: 'Smart' },
    { id: 'map', label: 'Map Explorer', icon: Map },
    { id: 'chat', label: 'AI Advisor', icon: Bot, highlight: true },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => {
            setActivePage('home');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-accent-purple flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand-500/25 group-hover:scale-105 transition-transform">
            E
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
              ESTATE<span className="text-brand-500">LQ</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-gradient-to-r from-brand-500 to-accent-purple text-white shadow-sm">
                AI
              </span>
            </div>
            <div className="text-[10px] font-semibold text-slate-400 -mt-1 tracking-wider uppercase">
              Investment Advisor
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = activePage === link.id;

            return (
              <button
                key={link.id}
                onClick={() => setActivePage(link.id)}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400 font-bold shadow-sm'
                    : link.highlight
                    ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-md hover:opacity-90'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-navy-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>

                {/* AI Badge */}
                {link.badge && !link.highlight && (
                  <span className="text-[9px] px-1 py-0.2 rounded bg-brand-500/20 text-brand-600 dark:text-brand-300 font-bold">
                    {link.badge}
                  </span>
                )}

                {/* Compare Count */}
                {link.count > 0 && (
                  <span className="w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {link.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Icons & Theme Toggle */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all hover:scale-105"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2.5 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white/95 dark:bg-navy-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = activePage === link.id;

            return (
              <button
                key={link.id}
                onClick={() => {
                  setActivePage(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                  isActive
                    ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-brand-500" />
                  <span>{link.label}</span>
                </div>
                {link.count > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-500 text-white text-[10px] font-bold">
                    {link.count} selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
