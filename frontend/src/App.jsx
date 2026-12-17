import React, { useState, useEffect } from 'react';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { CompareDrawer } from './components/CompareDrawer';
import { ChatDrawer } from './components/ChatDrawer';

// Pages
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { SearchPage } from './pages/SearchPage';
import { PredictorPage } from './pages/PredictorPage';
import { ComparePage } from './pages/ComparePage';
import  AnalyticsPage  from './pages/AnalyticsPage';
import { LocationsPage } from './pages/LocationsPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { MapPage } from './pages/MapPage';
import { AdvisorChatPage } from './pages/AdvisorChatPage';
import { AskingListingsPage } from './pages/AskingListingsPage';

export function App() {
  const [activePage, setActivePage] = useState('home');

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('estatelq_theme');
    return saved ? saved === 'dark' : true;
  });

  const [selectedProperty, setSelectedProperty] = useState(null);

  const [compareList, setCompareList] = useState([]);

  // Property data passed from selected property → Predictor
  const [initialPredictorProperty, setInitialPredictorProperty] =
    useState(null);

  // Property data passed from Predictor → Analytics
  const [analyticsProperty, setAnalyticsProperty] = useState(null);

  // =========================================================
  // SYNC THEME WITH DOCUMENT
  // =========================================================
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('estatelq_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('estatelq_theme', 'light');
    }
  }, [isDark]);

  // =========================================================
  // SCROLL TO TOP ON PAGE CHANGE
  // =========================================================
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, [activePage]);

  // =========================================================
  // COMPARE FUNCTIONS
  // =========================================================
  const handleToggleCompare = (property) => {
    if (compareList.some((p) => p.id === property.id)) {
      setCompareList(
        compareList.filter((p) => p.id !== property.id)
      );
    } else {
      if (compareList.length >= 4) {
        alert(
          'You can compare a maximum of 4 properties simultaneously.'
        );
        return;
      }

      setCompareList([...compareList, property]);
    }
  };

  const handleRemoveFromCompare = (propertyId) => {
  if (propertyId === null || propertyId === undefined) return;

  setCompareList((currentList) =>
    currentList.filter(
      (p) => String(p.id) !== String(propertyId)
    )
  );
};

  const handleClearCompare = () => {
    setCompareList([]);
  };

  // =========================================================
  // NAVIGATE TO PREDICTOR WITH SELECTED PROPERTY
  // =========================================================
  const handleNavigateToPredictor = (property) => {
    setInitialPredictorProperty(property);
    setActivePage('predictor');
  };

  // =========================================================
  // NAVIGATE TO ANALYTICS WITH PROPERTY DATA
  // =========================================================
  const handleNavigateToAnalytics = (property) => {
    setAnalyticsProperty(property);
    setActivePage('analytics');
  };

  // =========================================================
  // APP UI
  // =========================================================
  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">

      {/* Top Navbar */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        isDark={isDark}
        setIsDark={setIsDark}
        compareCount={compareList.length}
      />

      {/* Main Routed Content */}
      <main className="flex-1">

        {/* HOME */}
        {activePage === 'home' && (
          <HomePage
            setActivePage={setActivePage}
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {/* DASHBOARD */}
        {activePage === 'dashboard' && (
          <DashboardPage
            setActivePage={setActivePage}
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {/* SEARCH */}
        {activePage === 'search' && (
          <SearchPage
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {/* PREDICTOR */}
        {activePage === 'predictor' && (
          <PredictorPage
            initialProperty={initialPredictorProperty}
            setActivePage={setActivePage}
            onNavigateToAnalytics={handleNavigateToAnalytics}
          />
        )}

        {/* COMPARE */}
{activePage === 'compare' && (
  <ComparePage
    compareList={compareList}
    onRemoveFromCompare={handleRemoveFromCompare}
    onClearCompare={handleClearCompare}
    onSelectProperty={setSelectedProperty}
    onToggleCompare={handleToggleCompare}
    setActivePage={setActivePage}
  />
)}

        {/* ANALYTICS */}
        {activePage === 'analytics' && (
          <AnalyticsPage
            analyticsProperty={analyticsProperty}
          />
        )}

        {/* LOCATIONS */}
        {activePage === 'locations' && (
          <LocationsPage
            setActivePage={setActivePage}
            onSelectLocationFilter={(loc) => {
              setActivePage('search');
            }}
          />
        )}

        {/* RECOMMENDATIONS */}
        {activePage === 'recommendations' && (
          <RecommendationsPage
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            setActivePage={setActivePage}
          />
        )}

        {/* MAP */}
{activePage === 'map' && (
  <MapPage
    onSelectProperty={setSelectedProperty}
    compareList={compareList}
    onToggleCompare={handleToggleCompare}
    setActivePage={setActivePage}
  />
)}

        {/* CHAT */}
        {activePage === 'chat' && (
          <AdvisorChatPage
            onSelectProperty={setSelectedProperty}
            setActivePage={setActivePage}
          />
        )}
        {/* SOURCE-BACKED MARKET LISTINGS */}
{activePage === 'asking-listings' && (
  <AskingListingsPage />
)}
      </main>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onNavigateToPredictor={handleNavigateToPredictor}
        />
      )}

      {/* Floating Compare Tray Drawer */}
      {activePage !== 'compare' && (
        <CompareDrawer
          selectedProperties={compareList}
          onRemove={handleRemoveFromCompare}
          onClear={handleClearCompare}
          onCompareNow={() => setActivePage('compare')}
        />
      )}

      {/* Floating AI Advisor Chat Widget */}
      {activePage !== 'chat' && (
        <ChatDrawer />
      )}

      {/* Footer */}
      <Footer setActivePage={setActivePage} />

    </div>
  );
}

export default App;