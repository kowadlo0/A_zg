import React, {useState, useEffect, useCallback} from 'react';
import {APIProvider} from '@vis.gl/react-google-maps';
import {Play, Pause, ChevronLeft, ChevronRight} from 'lucide-react';
import {
  HISTORICAL_LANDMARKS,
  getEpochForYear,
  type LandmarkCategory,
} from './data/zielonaGoraHistory';
import {
  HistoricalMapView,
  type ResolvedPlaceInfo,
} from './components/HistoricalMapView';
import {TimelineBar} from './components/TimelineBar';
import {LandmarkDetailCard} from './components/LandmarkDetailCard';
import {ThenNowGallery} from './components/ThenNowGallery';
import {NameGlossaryView} from './components/NameGlossaryView';
import {EpochsView} from './components/EpochsView';
import {CityBoundariesView} from './components/CityBoundariesView';

type AppView = 'map' | 'boundaries' | 'cards' | 'glossary' | 'epochs';

const VISITED_STORAGE_KEY = 'kronika-zg-visited-v1';
const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

function loadVisitedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(VISITED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('map');
  const [selectedYear, setSelectedYear] = useState<number>(1905);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>('stary-rynek');
  const [activeCategory, setActiveCategory] = useState<LandmarkCategory | 'all'>('all');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [visitedIds, setVisitedIds] = useState<string[]>(() => loadVisitedIds());
  const [resolvedPlaces, setResolvedPlaces] = useState<Record<string, ResolvedPlaceInfo>>({});
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);
  const [fitBoundarySignal, setFitBoundarySignal] = useState<number>(0);

  // Listen for Demo Key Google Maps Platform quota/auth events
  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Persist visited landmarks locally
  useEffect(() => {
    try {
      window.localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(visitedIds));
    } catch {
      // Ignore storage write errors in private contexts
    }
  }, [visitedIds]);

  // Smooth timeline playback animation across 1222–2026
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedYear((prev) => {
        if (prev >= 2026) {
          setIsPlaying(false);
          return 2026;
        }
        // Step faster across early centuries, slower across dense 1818-2026 period
        const step = prev < 1800 ? 8 : prev < 1940 ? 2 : 1;
        return Math.min(2026, prev + step);
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleToggleVisited = useCallback((id: string) => {
    setVisitedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handlePlacesResolved = useCallback((updates: Record<string, ResolvedPlaceInfo>) => {
    setResolvedPlaces((prev) => ({...prev, ...updates}));
  }, []);

  const handleYearChange = useCallback((year: number) => {
    setIsPlaying(false);
    setSelectedYear(year);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (activeView !== 'map' && activeView !== 'boundaries') {
      setActiveView('map');
    }
    setIsPlaying((prev) => {
      if (!prev && selectedYear >= 2026) {
        setSelectedYear(1222);
      }
      return !prev;
    });
  }, [activeView, selectedYear]);

  const handleOpenOnMap = useCallback((landmarkId: string, year?: number) => {
    setIsPlaying(false);
    setSelectedLandmarkId(landmarkId);
    if (typeof year === 'number') {
      setSelectedYear(year);
    }
    setActiveView('map');
  }, []);

  const handleShowBoundaryOnMap = useCallback((year: number) => {
    setIsPlaying(false);
    setSelectedYear(year);
    setActiveView('map');
    setFitBoundarySignal((n) => n + 1);
  }, []);

  const handleJumpToEpochOnMap = useCallback((year: number, landmarkId?: string) => {
    setIsPlaying(false);
    setSelectedYear(year);
    if (landmarkId) {
      setSelectedLandmarkId(landmarkId);
    }
    setActiveView('map');
  }, []);

  const selectedLandmark =
    HISTORICAL_LANDMARKS.find((l) => l.id === selectedLandmarkId) ?? HISTORICAL_LANDMARKS[0];
  const selectedIndex = HISTORICAL_LANDMARKS.findIndex((l) => l.id === selectedLandmark.id);
  const currentEpoch = getEpochForYear(selectedYear);

  const handleStepLandmark = (delta: number) => {
    const nextIdx =
      (selectedIndex + delta + HISTORICAL_LANDMARKS.length) % HISTORICAL_LANDMARKS.length;
    setSelectedLandmarkId(HISTORICAL_LANDMARKS[nextIdx].id);
  };

  const navItems: {id: AppView; label: string}[] = [
    {id: 'map', label: 'Mapa czasu'},
    {id: 'boundaries', label: 'Granice i ludność'},
    {id: 'cards', label: 'Karty kiedyś i dziś'},
    {id: 'glossary', label: 'Słownik nazw'},
    {id: 'epochs', label: 'Oś epok'},
  ];

  const appBody = (
    <div className="flex min-h-screen flex-col bg-[#FBF9F5] text-[#1C1917]">
      {/* Mandatory Google Maps Platform Demo Key Quota Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#DFD9CE] bg-[#FBF9F5]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('map')}
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1C1917] hover:text-[#7F1D2C] transition-colors whitespace-nowrap shrink-0"
          >
            Kronika Zielonej Góry
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Nawigacja główna"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B655E]"
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#1C1917] after:absolute after:inset-x-0 after:-bottom-[21px] after:h-0.5 after:bg-[#7F1D2C]'
                      : 'hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-md bg-[#7F1D2C] px-4 py-2 text-xs sm:text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#631521] whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Zatrzymaj</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Odtwórz historię</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Compact Mobile View Switcher (visible only < md, within mobile sticky cap) */}
        <nav
          aria-label="Nawigacja mobilna"
          className="flex md:hidden items-center justify-between gap-1 overflow-x-auto border-t border-[#DFD9CE] bg-[#F2EEE7] px-3 py-1.5"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                activeView === item.id
                  ? 'bg-[#FBF9F5] text-[#7F1D2C] shadow-xs'
                  : 'text-[#6B655E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Area */}
      {activeView === 'map' && (
        <main className="flex flex-1 flex-col lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
          {/* Desktop 2-Column Split: Map Canvas + Curatorial "Kiedyś i dziś" Dossier */}
          <div className="flex flex-1 flex-col lg:flex-row lg:min-h-0">
            {/* Left/Primary Map Workspace */}
            <div className="flex flex-1 flex-col min-h-[460px] lg:min-h-0 lg:border-r lg:border-[#DFD9CE]">
              <HistoricalMapView
                selectedYear={selectedYear}
                selectedLandmarkId={selectedLandmark.id}
                activeCategory={activeCategory}
                resolvedPlaces={resolvedPlaces}
                onPlacesResolved={handlePlacesResolved}
                onSelectLandmark={setSelectedLandmarkId}
                onCategoryChange={setActiveCategory}
                onOpenBoundariesView={() => setActiveView('boundaries')}
                fitBoundarySignal={fitBoundarySignal}
                hasApiKey={Boolean(GOOGLE_MAPS_API_KEY)}
              />
            </div>

            {/* Right Asymmetric Curatorial Panel ("Karta Kiedyś i dziś") */}
            <aside
              aria-label="Karta wybranego miejsca Kiedyś i dziś"
              className="w-full shrink-0 bg-[#FBF9F5] lg:w-[460px] xl:w-[510px] lg:overflow-y-auto"
            >
              {/* Quick Landmark Stepper Strip */}
              <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[#DFD9CE] bg-[#F2EEE7] px-5 py-2.5 text-xs">
                <span className="font-mono text-[#6B655E] tabular-nums">
                  KARTA {String(selectedIndex + 1).padStart(2, '0')} / {String(HISTORICAL_LANDMARKS.length).padStart(2, '0')} · {currentEpoch.cityName}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepLandmark(-1)}
                    aria-label="Poprzedni obiekt"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DFD9CE] bg-[#FBF9F5] text-[#1C1917] hover:border-[#7F1D2C]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepLandmark(1)}
                    aria-label="Następny obiekt"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DFD9CE] bg-[#FBF9F5] text-[#1C1917] hover:border-[#7F1D2C]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <LandmarkDetailCard
                  landmark={selectedLandmark}
                  selectedYear={selectedYear}
                  resolvedAddress={resolvedPlaces[selectedLandmark.id]?.formattedAddress}
                  isVisited={visitedIds.includes(selectedLandmark.id)}
                  onToggleVisited={handleToggleVisited}
                  onJumpToYear={handleYearChange}
                />
              </div>
            </aside>
          </div>

          {/* Anchored Timeline Slider Rail */}
          <TimelineBar
            selectedYear={selectedYear}
            isPlaying={isPlaying}
            onYearChange={handleYearChange}
            onTogglePlay={handleTogglePlay}
          />
        </main>
      )}

      {activeView === 'boundaries' && (
        <main className="flex flex-1 flex-col">
          <div className="flex-1">
            <CityBoundariesView
              selectedYear={selectedYear}
              onYearChange={handleYearChange}
              onShowOnGoogleMap={handleShowBoundaryOnMap}
            />
          </div>
          <div className="sticky bottom-0 z-30 shadow-[0_-4px_16px_rgba(28,25,23,0.06)]">
            <TimelineBar
              selectedYear={selectedYear}
              isPlaying={isPlaying}
              onYearChange={handleYearChange}
              onTogglePlay={handleTogglePlay}
            />
          </div>
        </main>
      )}

      {activeView === 'cards' && (
        <main className="flex-1">
          <ThenNowGallery
            selectedYear={selectedYear}
            visitedIds={visitedIds}
            resolvedPlaces={resolvedPlaces}
            onToggleVisited={handleToggleVisited}
            onJumpToYear={handleYearChange}
            onOpenOnMap={handleOpenOnMap}
          />
        </main>
      )}

      {activeView === 'glossary' && (
        <main className="flex-1">
          <NameGlossaryView onOpenLandmarkOnMap={(id) => handleOpenOnMap(id, 1945)} />
        </main>
      )}

      {activeView === 'epochs' && (
        <main className="flex-1">
          <EpochsView
            selectedYear={selectedYear}
            onJumpToEpochOnMap={handleJumpToEpochOnMap}
          />
        </main>
      )}
    </div>
  );

  if (!GOOGLE_MAPS_API_KEY) {
    return appBody;
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      language="pl"
      region="PL"
      libraries={['marker', 'places', 'maps']}
    >
      {appBody}
    </APIProvider>
  );
}
