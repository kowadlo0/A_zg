import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  Layers,
  Eye,
  EyeOff,
  Loader2,
  Compass,
  Hexagon,
  Focus,
  BarChart3,
  Maximize2,
  RefreshCw,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  HISTORICAL_LANDMARKS,
  getLandmarkDisplayName,
  type HistoricalLandmark,
  type LandmarkCategory,
} from '../data/zielonaGoraHistory';
import {
  HISTORICAL_BOUNDARY_STAGES,
  MEDIEVAL_FORTIFICATION_POINTS,
  getBoundaryStageForYear,
  getInterpolatedPopulation,
  formatPolishNumber,
  formatAreaKm2,
} from '../data/zielonaGoraBoundaries';

export interface ResolvedPlaceInfo {
  lat: number;
  lng: number;
  formattedAddress?: string;
  displayName?: string;
}

interface HistoricalMapViewProps {
  selectedYear: number;
  selectedLandmarkId: string;
  activeCategory: LandmarkCategory | 'all';
  resolvedPlaces: Record<string, ResolvedPlaceInfo>;
  onPlacesResolved: (updates: Record<string, ResolvedPlaceInfo>) => void;
  onSelectLandmark: (id: string) => void;
  onCategoryChange: (cat: LandmarkCategory | 'all') => void;
  onOpenBoundariesView: () => void;
  fitBoundarySignal: number;
  hasApiKey: boolean;
}

// City-level initial viewport framing for Zielona Góra
const ZIELONA_GORA_VIEWPORT = {lat: 51.9356, lng: 15.5062};

const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 900;

// Short-term geospatial lat/lng cache (24h TTL — strictly within 30-day Maps Service Specific Terms;
// stores ONLY lat/lng coordinates to protect Demo Key quota across page reloads).
const COORDS_CACHE_KEY = 'kronika-zg-coords-v2';
const COORDS_TTL_MS = 24 * 60 * 60 * 1000;

interface CachedCoordEntry {
  lat: number;
  lng: number;
  ts: number;
}

function readCachedCoords(): Record<string, ResolvedPlaceInfo> {
  try {
    const raw = window.localStorage.getItem(COORDS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CachedCoordEntry>;
    const now = Date.now();
    const valid: Record<string, ResolvedPlaceInfo> = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (
        entry &&
        typeof entry.lat === 'number' &&
        typeof entry.lng === 'number' &&
        typeof entry.ts === 'number' &&
        now - entry.ts < COORDS_TTL_MS
      ) {
        valid[id] = {lat: entry.lat, lng: entry.lng};
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function writeCachedCoords(places: Record<string, ResolvedPlaceInfo>): void {
  try {
    const existingRaw = window.localStorage.getItem(COORDS_CACHE_KEY);
    const existing: Record<string, CachedCoordEntry> = existingRaw
      ? (JSON.parse(existingRaw) as Record<string, CachedCoordEntry>)
      : {};
    const now = Date.now();
    for (const [id, info] of Object.entries(places)) {
      existing[id] = {lat: info.lat, lng: info.lng, ts: now};
    }
    window.localStorage.setItem(COORDS_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage write issues in restricted browser modes
  }
}

// Module-level session cache so switching tabs never re-queries Places API
let sessionPlacesCache: Record<string, ResolvedPlaceInfo> = {};

/**
 * Resolves live landmark positions and formatted addresses via Google Maps Places API (New)
 * using Place.searchByText with locationBias around Zielona Góra, gentle batching, and fallback queries.
 */
function LandmarkPlacesResolver({
  retrySignal,
  onPlacesResolved,
  onStatusChange,
}: {
  retrySignal: number;
  onPlacesResolved: (updates: Record<string, ResolvedPlaceInfo>) => void;
  onStatusChange: (loading: boolean, resolvedCount: number, error: string | null) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const onResolvedRef = useRef(onPlacesResolved);
  const onStatusRef = useRef(onStatusChange);

  onResolvedRef.current = onPlacesResolved;
  onStatusRef.current = onStatusChange;

  useEffect(() => {
    if (!placesLib) return;

    let cancelled = false;

    // Seed from 24h lat/lng cache + in-memory session cache immediately
    const cached = readCachedCoords();
    const mergedInitial: Record<string, ResolvedPlaceInfo> = {
      ...cached,
      ...sessionPlacesCache,
    };
    sessionPlacesCache = mergedInitial;

    if (Object.keys(mergedInitial).length > 0) {
      onResolvedRef.current(mergedInitial);
    }

    const missing = HISTORICAL_LANDMARKS.filter((l) => !mergedInitial[l.id]);
    if (missing.length === 0) {
      onStatusRef.current(false, HISTORICAL_LANDMARKS.length, null);
      return;
    }

    onStatusRef.current(true, Object.keys(mergedInitial).length, null);

    const searchOne = async (landmark: HistoricalLandmark): Promise<ResolvedPlaceInfo | null> => {
      const queries = [landmark.placesQuery, landmark.fallbackPlacesQuery];
      for (const query of queries) {
        const {places} = await placesLib.Place.searchByText({
          textQuery: query,
          fields: ['displayName', 'location', 'formattedAddress'],
          locationBias: {center: ZIELONA_GORA_VIEWPORT, radius: 14000},
          language: 'pl',
          region: 'PL',
          maxResultCount: 1,
        });
        const match = places?.[0];
        if (match?.location) {
          return {
            lat: match.location.lat(),
            lng: match.location.lng(),
            formattedAddress: match.formattedAddress ?? undefined,
            displayName: match.displayName ?? undefined,
          };
        }
      }
      return null;
    };

    const run = async () => {
      const updates: Record<string, ResolvedPlaceInfo> = {...mergedInitial};
      let quotaHit = false;
      const BATCH_SIZE = 3;

      for (let i = 0; i < missing.length; i += BATCH_SIZE) {
        if (cancelled) return;
        const batch = missing.slice(i, i + BATCH_SIZE);
        const settled = await Promise.allSettled(
          batch.map(async (landmark) => ({
            id: landmark.id,
            info: await searchOne(landmark),
          }))
        );

        let batchAdded = false;
        for (const outcome of settled) {
          if (outcome.status === 'fulfilled' && outcome.value.info) {
            updates[outcome.value.id] = outcome.value.info;
            batchAdded = true;
          } else if (outcome.status === 'rejected') {
            const msg =
              outcome.reason instanceof Error
                ? outcome.reason.message
                : String(outcome.reason);
            if (
              msg.includes('RESOURCE_EXHAUSTED') ||
              msg.includes('OVER_QUERY_LIMIT') ||
              msg.includes('429') ||
              msg.includes('Quota')
            ) {
              quotaHit = true;
            }
          }
        }

        if (batchAdded && !cancelled) {
          sessionPlacesCache = {...updates};
          writeCachedCoords(updates);
          onResolvedRef.current({...updates});
          onStatusRef.current(true, Object.keys(updates).length, null);
        }

        if (quotaHit) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          break;
        }

        if (i + BATCH_SIZE < missing.length) {
          await new Promise((r) => window.setTimeout(r, 150));
        }
      }

      if (!cancelled) {
        const count = Object.keys(updates).length;
        onStatusRef.current(
          false,
          count,
          count === 0
            ? 'Nie udało się pobrać lokalizacji zabytków z Places API.'
            : count < HISTORICAL_LANDMARKS.length
              ? `Wczytano ${count} z ${HISTORICAL_LANDMARKS.length} punktów na mapie.`
              : null
        );
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [placesLib, retrySignal]);

  return null;
}

/** Draws the active historical city boundary polygon (plus dashed contemporary reference) on Google Maps */
function HistoricalBoundaryOverlay({
  selectedYear,
  visible,
  fitTrigger,
}: {
  selectedYear: number;
  visible: boolean;
  fitTrigger: number;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const coreLib = useMapsLibrary('core');
  const stage = getBoundaryStageForYear(selectedYear);
  const modernStage = HISTORICAL_BOUNDARY_STAGES[HISTORICAL_BOUNDARY_STAGES.length - 1];
  const lastFitRef = useRef<number>(0);

  useEffect(() => {
    if (!map || !mapsLib || !visible) return;

    const activePolygon = new mapsLib.Polygon({
      paths: stage.polygon,
      strokeColor: stage.strokeColor,
      strokeOpacity: 0.92,
      strokeWeight: 2.5,
      fillColor: stage.strokeColor,
      fillOpacity: 0.14,
      clickable: false,
      zIndex: 5,
      map,
    });

    let referencePolyline: InstanceType<typeof mapsLib.Polyline> | null = null;
    if (stage.id !== modernStage.id) {
      const closedPath = [...modernStage.polygon, modernStage.polygon[0]];
      referencePolyline = new mapsLib.Polyline({
        path: closedPath,
        strokeColor: '#57534E',
        strokeOpacity: 0,
        icons: [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: 0.55,
              strokeWeight: 1.5,
              scale: 3,
            },
            offset: '0',
            repeat: '14px',
          },
        ],
        clickable: false,
        zIndex: 2,
        map,
      });
    }

    return () => {
      activePolygon.setMap(null);
      if (referencePolyline) {
        referencePolyline.setMap(null);
      }
    };
  }, [map, mapsLib, visible, stage, modernStage]);

  useEffect(() => {
    if (!map || !coreLib || fitTrigger === 0 || fitTrigger === lastFitRef.current) return;
    lastFitRef.current = fitTrigger;
    const bounds = new coreLib.LatLngBounds();
    for (const pt of stage.polygon) {
      bounds.extend(pt);
    }
    map.fitBounds(bounds, {top: 48, right: 48, bottom: 112, left: 48});
  }, [map, coreLib, fitTrigger, stage]);

  return null;
}

/** Smoothly pans to selected landmark or fits all visible markers when requested */
function MapCameraController({
  selectedLandmarkId,
  resolvedPlaces,
  fitAllPointsTrigger,
  filteredLandmarks,
}: {
  selectedLandmarkId: string;
  resolvedPlaces: Record<string, ResolvedPlaceInfo>;
  fitAllPointsTrigger: number;
  filteredLandmarks: HistoricalLandmark[];
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const lastPannedIdRef = useRef<string | null>(null);
  const lastFitAllRef = useRef<number>(0);

  useEffect(() => {
    if (!map) return;
    const target = resolvedPlaces[selectedLandmarkId];
    if (!target) return;
    if (lastPannedIdRef.current === selectedLandmarkId) return;
    lastPannedIdRef.current = selectedLandmarkId;
    map.panTo({lat: target.lat, lng: target.lng});
  }, [map, selectedLandmarkId, resolvedPlaces]);

  useEffect(() => {
    if (!map || !coreLib || fitAllPointsTrigger === 0 || fitAllPointsTrigger === lastFitAllRef.current) {
      return;
    }
    const pts = filteredLandmarks
      .map((l) => resolvedPlaces[l.id])
      .filter((p): p is ResolvedPlaceInfo => Boolean(p));
    if (pts.length === 0) return;
    lastFitAllRef.current = fitAllPointsTrigger;
    const bounds = new coreLib.LatLngBounds();
    for (const pt of pts) {
      bounds.extend({lat: pt.lat, lng: pt.lng});
    }
    map.fitBounds(bounds, {top: 56, right: 48, bottom: 110, left: 48});
  }, [map, coreLib, fitAllPointsTrigger, filteredLandmarks, resolvedPlaces]);

  return null;
}

/** Resilient archival cartographic fallback when Maps API is unavailable */
function ArchivalFallbackMap({
  landmarks,
  selectedYear,
  selectedLandmarkId,
  showFuture,
  showBoundaries,
  onSelectLandmark,
}: {
  landmarks: HistoricalLandmark[];
  selectedYear: number;
  selectedLandmarkId: string;
  showFuture: boolean;
  showBoundaries: boolean;
  onSelectLandmark: (id: string) => void;
}) {
  const stage = getBoundaryStageForYear(selectedYear);
  const stageIndex = HISTORICAL_BOUNDARY_STAGES.findIndex((s) => s.id === stage.id);
  const radius = 58 + stageIndex * 34;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F2EEE7]">
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id="archival-map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#DFD9CE" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="800" height="560" fill="url(#archival-map-grid)" />
        <ellipse
          cx="495"
          cy="365"
          rx="145"
          ry="82"
          fill="rgba(27,77,62,0.08)"
          stroke="#1B4D3E"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <ellipse
          cx="195"
          cy="415"
          rx="105"
          ry="62"
          fill="rgba(27,77,62,0.07)"
          stroke="#1B4D3E"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        {showBoundaries && (
          <ellipse
            cx="395"
            cy="278"
            rx={Math.min(350, radius * 1.18)}
            ry={Math.min(255, radius * 0.9)}
            fill="rgba(127,29,44,0.10)"
            stroke="#7F1D2C"
            strokeWidth="2.2"
          />
        )}
        <path
          d="M 40 165 Q 250 185 450 140 T 780 115"
          fill="none"
          stroke="#6B655E"
          strokeWidth="2"
          strokeDasharray="8 4"
          opacity="0.55"
        />
        <path
          d="M 80 320 Q 260 285 395 278 T 720 390"
          fill="none"
          stroke="#B8AF9E"
          strokeWidth="3"
        />
        <path
          d="M 385 40 Q 395 220 435 530"
          fill="none"
          stroke="#B8AF9E"
          strokeWidth="2.5"
        />
      </svg>

      {landmarks.map((landmark) => {
        const exists = selectedYear >= landmark.yearBuilt;
        if (!exists && !showFuture) return null;
        const isSelected = landmark.id === selectedLandmarkId;
        const label = getLandmarkDisplayName(landmark, selectedYear);

        return (
          <button
            key={landmark.id}
            type="button"
            onClick={() => onSelectLandmark(landmark.id)}
            style={{
              left: `${landmark.fallbackGridPos.x}%`,
              top: `${landmark.fallbackGridPos.y}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border px-2 py-1 text-left transition-transform duration-150 ${
              isSelected
                ? 'z-30 scale-105 border-[#7F1D2C] bg-[#7F1D2C] text-[#FBF9F5] shadow-md'
                : exists
                  ? 'z-20 border-[#1C1917]/20 bg-[#FBF9F5] text-[#1C1917] shadow-sm hover:border-[#7F1D2C]'
                  : 'z-10 border-dashed border-[#6B655E]/50 bg-[#FBF9F5]/80 text-[#6B655E]'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-medium whitespace-nowrap">
              <span className="font-mono text-[10px] opacity-75">{landmark.pinNumber}</span>
              <span>{label}</span>
            </div>
          </button>
        );
      })}

      <div className="absolute top-3 left-3 flex items-center gap-2 rounded-md border border-[#DFD9CE] bg-[#FBF9F5]/95 px-3 py-1.5 text-xs text-[#6B655E] shadow-xs">
        <Compass className="h-3.5 w-3.5 text-[#7F1D2C]" aria-hidden="true" />
        <span>Plan historyczny Zielonej Góry (oczekiwanie na klucz Google Maps)</span>
      </div>
    </div>
  );
}

/** Mounted strictly inside <APIProvider> so @vis.gl/react-google-maps hooks always have context */
function GoogleMapCanvas({
  filteredLandmarks,
  selectedYear,
  selectedLandmarkId,
  showFuture,
  showBoundaries,
  fitTrigger,
  fitAllPointsTrigger,
  mapTypeId,
  resolvedPlaces,
  onPlacesResolved,
  onSelectLandmark,
}: {
  filteredLandmarks: HistoricalLandmark[];
  selectedYear: number;
  selectedLandmarkId: string;
  showFuture: boolean;
  showBoundaries: boolean;
  fitTrigger: number;
  fitAllPointsTrigger: number;
  mapTypeId: 'roadmap' | 'hybrid';
  resolvedPlaces: Record<string, ResolvedPlaceInfo>;
  onPlacesResolved: (updates: Record<string, ResolvedPlaceInfo>) => void;
  onSelectLandmark: (id: string) => void;
}) {
  const apiStatus = useApiLoadingStatus();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [resolving, setResolving] = useState(false);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [retrySignal, setRetrySignal] = useState(0);

  const handleStatusChange = useCallback(
    (loading: boolean, count: number, error: string | null) => {
      setResolving(loading);
      setResolvedCount(count);
      setResolveError(error);
    },
    []
  );

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <ArchivalFallbackMap
        landmarks={filteredLandmarks}
        selectedYear={selectedYear}
        selectedLandmarkId={selectedLandmarkId}
        showFuture={showFuture}
        showBoundaries={showBoundaries}
        onSelectLandmark={onSelectLandmark}
      />
    );
  }

  return (
    <div className="relative h-full w-full">
      <GoogleMap
        defaultCenter={ZIELONA_GORA_VIEWPORT}
        defaultZoom={13}
        mapId="DEMO_MAP_ID"
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        disableDefaultUI={false}
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        onZoomChanged={(ev) => {
          if (typeof ev.detail.zoom === 'number') {
            setMapZoom(ev.detail.zoom);
          }
        }}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{width: '100%', height: '100%'}}
      >
        <LandmarkPlacesResolver
          retrySignal={retrySignal}
          onPlacesResolved={onPlacesResolved}
          onStatusChange={handleStatusChange}
        />
        <HistoricalBoundaryOverlay
          selectedYear={selectedYear}
          visible={showBoundaries}
          fitTrigger={fitTrigger}
        />
        <MapCameraController
          selectedLandmarkId={selectedLandmarkId}
          resolvedPlaces={resolvedPlaces}
          fitAllPointsTrigger={fitAllPointsTrigger}
          filteredLandmarks={filteredLandmarks}
        />

        {/* Medieval City Wall Gates & Surviving Wall Relics (visible 1323–1850 when boundaries are active) */}
        {showBoundaries &&
          selectedYear >= 1323 &&
          selectedYear <= 1850 &&
          MEDIEVAL_FORTIFICATION_POINTS.filter((pt) => selectedYear >= pt.yearBuilt).map((pt) => (
            <AdvancedMarker
              key={pt.id}
              position={{lat: pt.lat, lng: pt.lng}}
              zIndex={40}
              title={`${pt.name} (${pt.historicName}) — ${pt.note}`}
            >
              <div className="flex items-center gap-1 rounded border border-[#7F1D2C]/70 bg-[#FBF9F5]/95 px-1.5 py-0.5 text-[10px] font-medium text-[#7F1D2C] shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7F1D2C]" />
                <span className="whitespace-nowrap">{pt.name}</span>
              </div>
            </AdvancedMarker>
          ))}

        {filteredLandmarks.map((landmark, idx) => {
          const pos = resolvedPlaces[landmark.id];
          if (!pos) return null;

          const exists = selectedYear >= landmark.yearBuilt;
          if (!exists && !showFuture) return null;

          const isSelected = landmark.id === selectedLandmarkId;
          const isHovered = landmark.id === hoveredId;
          const showFullLabel = isSelected || isHovered || mapZoom >= 15;
          const label = getLandmarkDisplayName(landmark, selectedYear);

          let zIndex = idx + 10;
          if (isHovered) zIndex = Z_INDEX_HOVER;
          if (isSelected) zIndex = Z_INDEX_SELECTED;

          return (
            <AdvancedMarker
              key={landmark.id}
              position={{lat: pos.lat, lng: pos.lng}}
              zIndex={zIndex}
              title={`${landmark.pinNumber}. ${label} (${landmark.yearBuilt})`}
              onClick={() => onSelectLandmark(landmark.id)}
              onMouseEnter={() => setHoveredId(landmark.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {showFullLabel ? (
                <div
                  className={`group flex flex-col items-center transition-transform duration-150 ${
                    isSelected ? 'scale-105' : 'hover:scale-105'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 shadow-sm transition-colors ${
                      isSelected
                        ? 'border-[#FBF9F5] bg-[#7F1D2C] text-[#FBF9F5] shadow-md'
                        : exists
                          ? 'border-[#1C1917]/25 bg-[#FBF9F5] text-[#1C1917]'
                          : 'border-dashed border-[#6B655E]/70 bg-[#FBF9F5]/90 text-[#6B655E]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] font-semibold tabular-nums ${
                        isSelected ? 'text-[#FBF9F5]/85' : 'text-[#7F1D2C]'
                      }`}
                    >
                      {landmark.pinNumber}
                    </span>
                    <span className="max-w-[165px] truncate text-xs font-medium">{label}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isSelected ? 'text-[#FBF9F5]/85' : 'text-[#6B655E]'
                      }`}
                    >
                      {landmark.yearBuilt}
                    </span>
                  </div>
                  <div
                    className={`h-2 w-2 -mt-1 rotate-45 border-r border-b ${
                      isSelected
                        ? 'border-[#FBF9F5] bg-[#7F1D2C]'
                        : exists
                          ? 'border-[#1C1917]/25 bg-[#FBF9F5]'
                          : 'border-[#6B655E]/70 bg-[#FBF9F5]/90'
                    }`}
                  />
                </div>
              ) : (
                /* Compact numbered archival pin at city zoom so dense Old Town points stay clearly separated */
                <div className="flex flex-col items-center transition-transform duration-150 hover:scale-110">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold shadow-md tabular-nums ${
                      exists
                        ? 'border-[#FBF9F5] bg-[#1C1917] text-[#FBF9F5]'
                        : 'border-dashed border-[#6B655E] bg-[#FBF9F5]/95 text-[#6B655E]'
                    }`}
                  >
                    {landmark.pinNumber}
                  </div>
                </div>
              )}
            </AdvancedMarker>
          );
        })}
      </GoogleMap>

      {resolving && (
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-md border border-[#DFD9CE] bg-[#FBF9F5]/95 px-3 py-1.5 text-xs text-[#1C1917] shadow-sm">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7F1D2C]" aria-hidden="true" />
          <span>
            Wczytywanie punktów na mapie ({resolvedCount}/{HISTORICAL_LANDMARKS.length})…
          </span>
        </div>
      )}

      {!resolving && resolveError && (
        <div className="absolute left-3 top-3 flex items-center gap-2.5 max-w-sm rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 shadow-sm">
          <span>{resolveError}</span>
          <button
            type="button"
            onClick={() => setRetrySignal((n) => n + 1)}
            className="inline-flex items-center gap-1 rounded border border-amber-400 bg-white px-2 py-0.5 text-[11px] font-medium text-amber-950 hover:bg-amber-100 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>Ponów</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function HistoricalMapView({
  selectedYear,
  selectedLandmarkId,
  activeCategory,
  resolvedPlaces,
  onPlacesResolved,
  onSelectLandmark,
  onCategoryChange,
  onOpenBoundariesView,
  fitBoundarySignal,
  hasApiKey,
}: HistoricalMapViewProps) {
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [showFuture, setShowFuture] = useState(true);
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [localFitTrigger, setLocalFitTrigger] = useState(0);
  const [fitAllPointsTrigger, setFitAllPointsTrigger] = useState(0);

  const combinedFitTrigger = fitBoundarySignal + localFitTrigger;
  const activeStage = getBoundaryStageForYear(selectedYear);
  const population = getInterpolatedPopulation(selectedYear);

  const filteredLandmarks = HISTORICAL_LANDMARKS.filter(
    (l) => activeCategory === 'all' || l.category === activeCategory
  );

  const visibleCount = filteredLandmarks.filter((l) => {
    const exists = selectedYear >= l.yearBuilt;
    if (!exists && !showFuture) return false;
    return hasApiKey ? Boolean(resolvedPlaces[l.id]) : true;
  }).length;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#EBE6DF]">
      {/* Map Workspace Filter & Layer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD9CE] bg-[#F2EEE7] px-3 py-2 sm:px-4 shrink-0">
        <div
          className="flex items-center gap-1 overflow-x-auto"
          role="group"
          aria-label="Filtruj obiekty na mapie według kategorii"
        >
          {(['all', 'winiarstwo', 'architektura', 'przemysl', 'kultura'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === cat
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#6B655E] hover:bg-[#EBE6DF] hover:text-[#1C1917]'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="font-mono text-[11px] text-[#6B655E] px-1 tabular-nums whitespace-nowrap">
            Punkty: <strong className="text-[#1C1917]">{visibleCount}</strong>/{filteredLandmarks.length}
          </span>

          {hasApiKey && (
            <button
              type="button"
              onClick={() => setFitAllPointsTrigger((n) => n + 1)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#7F1D2C] hover:text-[#7F1D2C] whitespace-nowrap shrink-0"
              title="Dopasuj widok mapy do wszystkich punktów historycznych"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#7F1D2C]" aria-hidden="true" />
              <span>Wszystkie punkty</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBoundaries((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showBoundaries
                ? 'border-[#7F1D2C]/40 bg-[#7F1D2C]/10 text-[#7F1D2C]'
                : 'border-[#DFD9CE] bg-[#FBF9F5] text-[#6B655E] hover:border-[#6B655E]'
            }`}
          >
            <Hexagon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Granice</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFuture((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#6B655E] whitespace-nowrap shrink-0"
          >
            {showFuture ? (
              <Eye className="h-3.5 w-3.5 text-[#6B655E]" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-[#6B655E]" aria-hidden="true" />
            )}
            <span>{showFuture ? 'Przyszłe' : 'Istniejące'}</span>
          </button>

          {hasApiKey && (
            <button
              type="button"
              onClick={() => setMapTypeId((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#6B655E] whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-[#7F1D2C]" aria-hidden="true" />
              <span>{mapTypeId === 'roadmap' ? 'Satelita' : 'Mapa'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Explicit non-collapsing map viewport (CF2 safe at all screen sizes) */}
      <div className="relative h-[460px] w-full md:h-[520px] lg:h-auto lg:min-h-0 lg:flex-1">
        <div className="absolute inset-0">
          {hasApiKey ? (
            <GoogleMapCanvas
              filteredLandmarks={filteredLandmarks}
              selectedYear={selectedYear}
              selectedLandmarkId={selectedLandmarkId}
              showFuture={showFuture}
              showBoundaries={showBoundaries}
              fitTrigger={combinedFitTrigger}
              fitAllPointsTrigger={fitAllPointsTrigger}
              mapTypeId={mapTypeId}
              resolvedPlaces={resolvedPlaces}
              onPlacesResolved={onPlacesResolved}
              onSelectLandmark={onSelectLandmark}
            />
          ) : (
            <ArchivalFallbackMap
              landmarks={filteredLandmarks}
              selectedYear={selectedYear}
              selectedLandmarkId={selectedLandmarkId}
              showFuture={showFuture}
              showBoundaries={showBoundaries}
              onSelectLandmark={onSelectLandmark}
            />
          )}
        </div>

        {/* Floating Archival Boundaries & Demographics HUD */}
        {showBoundaries && (
          <div className="pointer-events-auto absolute bottom-3 left-3 z-20 max-w-[300px] sm:max-w-[330px] rounded-lg border border-[#DFD9CE] bg-[#FBF9F5]/95 p-3 shadow-md backdrop-blur-xs">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#7F1D2C] tabular-nums">
                GRANICE · {selectedYear} R.
              </span>
              <span className="font-mono text-xs font-semibold text-[#1C1917] tabular-nums">
                {formatAreaKm2(activeStage.areaKm2)} km²
              </span>
            </div>

            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-serif text-sm font-semibold text-[#1C1917] truncate">
                {activeStage.shortLabel}
              </span>
              <span className="font-mono text-xs text-[#1B4D3E] font-medium tabular-nums whitespace-nowrap shrink-0">
                ~{formatPolishNumber(population)} os.
              </span>
            </div>

            <div className="mt-1 text-[10px] text-[#6B655E] leading-snug">
              {activeStage.precisionLabel}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#DFD9CE] pt-2">
              {hasApiKey && (
                <button
                  type="button"
                  onClick={() => setLocalFitTrigger((n) => n + 1)}
                  className="inline-flex items-center gap-1 rounded border border-[#DFD9CE] bg-[#F2EEE7] px-2 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:border-[#7F1D2C] hover:text-[#7F1D2C] whitespace-nowrap shrink-0"
                >
                  <Focus className="h-3 w-3" aria-hidden="true" />
                  <span>Dopasuj do granic</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenBoundariesView}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7F1D2C] underline underline-offset-4 hover:text-[#631521] whitespace-nowrap shrink-0"
              >
                <BarChart3 className="h-3 w-3" aria-hidden="true" />
                <span>Schemat i ludność</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
