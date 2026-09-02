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
import { AnalyticsPage } from './pages/AnalyticsPage';
import { LocationsPage } from './pages/LocationsPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { MapPage } from './pages/MapPage';
import { AdvisorChatPage } from './pages/AdvisorChatPage';

export function App() {
  const [activePage, setActivePage] = useState('home');
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('estatelq_theme');
    return saved ? saved === 'dark' : true;
  });

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [initialPredictorProperty, setInitialPredictorProperty] = useState(null);

  // Sync theme with document element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('estatelq_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('estatelq_theme', 'light');
    }
  }, [isDark]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  // Compare functions
  const handleToggleCompare = (property) => {
    if (compareList.some((p) => p.id === property.id)) {
      setCompareList(compareList.filter((p) => p.id !== property.id));
    } else {
      if (compareList.length >= 4) {
        alert('You can compare a maximum of 4 properties simultaneously.');
        return;
      }
      setCompareList([...compareList, property]);
    }
  };

  const handleRemoveFromCompare = (propertyId) => {
    setCompareList(compareList.filter((p) => p.id !== propertyId));
  };

  const handleClearCompare = () => {
    setCompareList([]);
  };

  const handleNavigateToPredictor = (property) => {
    setInitialPredictorProperty(property);
    setActivePage('predictor');
  };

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
        {activePage === 'home' && (
          <HomePage
            setActivePage={setActivePage}
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardPage
            setActivePage={setActivePage}
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {activePage === 'search' && (
          <SearchPage
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {activePage === 'predictor' && (
          <PredictorPage
            initialProperty={initialPredictorProperty}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'compare' && (
          <ComparePage
            compareList={compareList}
            onRemoveFromCompare={handleRemoveFromCompare}
            onClearCompare={handleClearCompare}
            onSelectProperty={setSelectedProperty}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'analytics' && (
          <AnalyticsPage />
        )}

        {activePage === 'locations' && (
          <LocationsPage
            setActivePage={setActivePage}
            onSelectLocationFilter={(loc) => {
              setActivePage('search');
            }}
          />
        )}

        {activePage === 'recommendations' && (
          <RecommendationsPage
            onSelectProperty={setSelectedProperty}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'map' && (
          <MapPage
            onSelectProperty={setSelectedProperty}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'chat' && (
          <AdvisorChatPage
            onSelectProperty={setSelectedProperty}
            setActivePage={setActivePage}
          />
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
