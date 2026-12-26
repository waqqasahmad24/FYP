import React, { useState, useEffect } from 'react';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import LandingPage from './pages/LandingPage';
import RequirementsFormPage from './pages/RequirementsFormPage';
import NakshaWorkspacePage from './pages/NakshaWorkspacePage';

export default function App() {
  // Navigation State: 'landing' | 'form' | 'workspace'
  const [currentPage, setCurrentPage] = useState('landing');

  // Light / Dark Theme State
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('arcadia-theme') || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('arcadia-theme', theme);
  }, [theme]);

  // Shared House Plan Configuration
  const [planConfig, setPlanConfig] = useState({
    selectedPlotId: '5-marla',
    marlaSqFt: 272,
    roomsOnGround: 2,
    wantsGallery: true,
    wantsGarden: true,
    preferences: {
      parking: 'car_porch',
      kitchenType: 'open',
      drawingStyle: 'separate'
    }
  });

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors">
      {/* Top Navigation with Light/Dark Theme Toggle */}
      <Navbar
        onNavigate={handleNavigate}
        currentPage={currentPage}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />

      {/* Main Content */}
      <main className="flex-grow">
        {currentPage === 'landing' && (
          <LandingPage onGetStarted={() => handleNavigate('form')} />
        )}

        {currentPage === 'form' && (
          <RequirementsFormPage
            config={planConfig}
            onChangeConfig={setPlanConfig}
            onGenerate={() => handleNavigate('workspace')}
          />
        )}

        {currentPage === 'workspace' && (
          <NakshaWorkspacePage
            config={planConfig}
            onChangeConfig={setPlanConfig}
            theme={theme}
          />
        )}
      </main>

      {/* Clean Footer */}
      <Footer />
    </div>
  );
}
