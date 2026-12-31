import React, { useState, useEffect } from 'react';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import LandingPage from './pages/LandingPage';
import RequirementsFormPage from './pages/RequirementsFormPage';
import NakshaWorkspacePage from './pages/NakshaWorkspacePage';
import { PLOT_OPTIONS, getPlotWithDimensions } from './constants/plotOptions';
import { nakshaApi } from './api/nakshaApi';

function buildRequirementsPayload(config, projectId) {
  const basePlot = PLOT_OPTIONS.find((p) => p.id === config.selectedPlotId) || PLOT_OPTIONS[1];
  const computedPlot = getPlotWithDimensions(basePlot, config.marlaSqFt);
  const prefs = config.preferences || {};
  return {
    ...(projectId ? { projectId } : {}),
    projectName: `${computedPlot.title} House Project`,
    locationScheme: 'Peshawar (PDA)',
    plotWidth: computedPlot.widthFt,
    plotLength: computedPlot.depthFt,
    plotSize: basePlot.marla,
    plotUnit: 'marla',
    marlaSqft: config.marlaSqFt,
    bedrooms: config.roomsOnGround,
    bathrooms: Math.min(config.roomsOnGround, 3),
    kitchen: true,
    livingRoom: true,
    drawingRoom: true,
    diningRoom: false,
    storeRoom: false,
    wantsGallery: config.wantsGallery,
    wantsGarden: basePlot.marla === 10 ? config.wantsGarden : false,
    parking: prefs.parking || 'car_porch',
    setbacks: {
      front: 0,
      rear: config.wantsGallery ? (basePlot.marla >= 10 ? 5.5 : basePlot.marla >= 7 ? 4.5 : basePlot.marla >= 5 ? 4 : 3) : 0,
      left: 0,
      right: config.wantsGallery ? (basePlot.marla >= 10 ? 4.5 : basePlot.marla >= 5 ? 3 : 2.5) : 0
    },
    otherPreferences: {
      kitchenType: prefs.kitchenType || 'open',
      drawingStyle: prefs.drawingStyle || 'separate'
    }
  };
}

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

  // Backend Session State (real PostgreSQL data)
  const [projectId, setProjectId] = useState(null);
  const [plans, setPlans] = useState([]);
  const [activePlanId, setActivePlanId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Complete Backend Flow:
   * 1) POST /api/requirements (or PUT /api/requirements/:projectId if updating)
   * 2) POST /api/plans/projects/:projectId/generate (saves 10 candidates in PostgreSQL)
   * 3) GET  /api/plans/projects/:projectId (retrieves persisted plans from PostgreSQL)
   */
  const handleGenerateViaBackend = async (nextConfig = planConfig) => {
    setIsGenerating(true);
    setApiError('');
    const basePlot = PLOT_OPTIONS.find((p) => p.id === nextConfig.selectedPlotId) || PLOT_OPTIONS[1];

    try {
      const payload = buildRequirementsPayload(nextConfig, projectId);
      let activeProjectId = projectId;

      if (activeProjectId) {
        await nakshaApi.updateRequirements(activeProjectId, payload);
      } else {
        const saved = await nakshaApi.saveRequirements(payload);
        activeProjectId = saved.data.project.id;
        setProjectId(activeProjectId);
      }

      await nakshaApi.generatePlans(activeProjectId, 10);

      // Retrieve the actual saved plans back from PostgreSQL
      const listRes = await nakshaApi.listPlans(activeProjectId, 1, 20);
      const savedPlans = listRes.data || [];
      setPlans(savedPlans);
      setActivePlanId(savedPlans[0]?.id || null);

      handleNavigate('workspace');
    } catch (pgErr) {
      // Fallback: try retrieving real saved nakshas from database/nakshas.json via backend API
      try {
        const jsonRes = await nakshaApi.listJsonNakshas(basePlot.marla);
        const jsonPlans = jsonRes.data || [];
        if (jsonPlans.length > 0) {
          setPlans(jsonPlans);
          setActivePlanId(jsonPlans[0].id);
          setApiError(
            'PostgreSQL is offline — loaded saved plans from database/nakshas.json via the Node.js backend.'
          );
          handleNavigate('workspace');
          return;
        }
      } catch {
        // Backend server itself is not reachable
      }

      const rawMsg = String(pgErr.message || '');
      const isNetworkDown =
        rawMsg.toLowerCase().includes('failed to fetch') ||
        rawMsg.toLowerCase().includes('networkerror');
      setApiError(
        isNetworkDown
          ? 'Backend server is not running on http://localhost:5000. Open a terminal and run: cd D:\\FYP\\AI-Assisted-3D-house-planning\\backend && npm run dev'
          : rawMsg || 'Could not generate plans from backend.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReplaceActivePlan = (updatedPlan) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === updatedPlan.id ? updatedPlan : p))
    );
    setActivePlanId(updatedPlan.id);
  };

  return (
    <div className="min-h-screen bg-[#f6f5f1] dark:bg-[#141413] text-stone-900 dark:text-[#f2f1ec] flex flex-col justify-between transition-colors">
      <Navbar
        onNavigate={handleNavigate}
        currentPage={currentPage}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="flex-grow">
        {currentPage === 'landing' && (
          <LandingPage onGetStarted={() => handleNavigate('form')} />
        )}

        {currentPage === 'form' && (
          <RequirementsFormPage
            config={planConfig}
            onChangeConfig={setPlanConfig}
            onGenerate={() => handleGenerateViaBackend(planConfig)}
            isGenerating={isGenerating}
            apiError={apiError}
          />
        )}

        {currentPage === 'workspace' && (
          <NakshaWorkspacePage
            config={planConfig}
            onChangeConfig={setPlanConfig}
            theme={theme}
            projectId={projectId}
            plans={plans}
            activePlanId={activePlanId}
            onSelectPlanId={setActivePlanId}
            onRegenerate={() => handleGenerateViaBackend(planConfig)}
            onUpdateActivePlan={handleReplaceActivePlan}
            isGenerating={isGenerating}
            apiError={apiError}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
