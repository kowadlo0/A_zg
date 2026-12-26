import React, {useMemo, useState} from 'react';
import {Compass, Maximize2, ZoomIn, Shield, ArrowUpRight, Users, Map as MapIcon} from 'lucide-react';
import {
  HISTORICAL_BOUNDARY_STAGES,
  MEDIEVAL_FORTIFICATION_POINTS,
  ZLOTA_LACZA_OLD_COURSE,
  POPULATION_TIMELINE,
  CITY_DISTRICT_LABELS,
  getBoundaryStageForYear,
  getInterpolatedPopulation,
  formatPolishNumber,
  formatAreaKm2,
  type LatLngPoint,
} from '../data/zielonaGoraBoundaries';
import {getEpochForYear} from '../data/zielonaGoraHistory';

interface CityBoundariesViewProps {
  selectedYear: number;
  onYearChange: (year: number) => void;
  onShowOnGoogleMap: (year: number) => void;
}

type SchematicZoom = 'full' | 'historic-city' | 'medieval-walls';

const BOUNDS_BY_MODE: Record<
  SchematicZoom,
  {minLat: number; maxLat: number; minLng: number; maxLng: number; scaleMid: string; scaleMax: string}
> = {
  full: {
    minLat: 51.838,
    maxLat: 52.042,
    minLng: 15.398,
    maxLng: 15.652,
    scaleMid: '2,5',
    scaleMax: '5 km',
  },
  'historic-city': {
    minLat: 51.892,
    maxLat: 51.984,
    minLng: 15.438,
    maxLng: 15.586,
    scaleMid: '1',
    scaleMax: '2 km',
  },
  'medieval-walls': {
    minLat: 51.9367,
    maxLat: 51.9403,
    minLng: 15.5023,
    maxLng: 15.5085,
    scaleMid: '50',
    scaleMax: '100 m',
  },
};

const SVG_W = 680;
const SVG_H = 520;
const PAD = 34;

function projectPoint(point: LatLngPoint, mode: SchematicZoom): {x: number; y: number} {
  const b = BOUNDS_BY_MODE[mode];
  const nx = (point.lng - b.minLng) / (b.maxLng - b.minLng);
  const ny = (b.maxLat - point.lat) / (b.maxLat - b.minLat);
  return {
    x: PAD + nx * (SVG_W - PAD * 2),
    y: PAD + ny * (SVG_H - PAD * 2),
  };
}

function polygonToSvgPoints(poly: LatLngPoint[], mode: SchematicZoom): string {
  return poly
    .map((pt) => {
      const p = projectPoint(pt, mode);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

function polylineToSvgPath(pts: LatLngPoint[], mode: SchematicZoom): string {
  return pts
    .map((pt, idx) => {
      const p = projectPoint(pt, mode);
      return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    })
    .join(' ');
}

export function CityBoundariesView({
  selectedYear,
  onYearChange,
  onShowOnGoogleMap,
}: CityBoundariesViewProps) {
  const [zoomMode, setZoomMode] = useState<SchematicZoom>('full');
  const [compareYear, setCompareYear] = useState<number>(1900);

  const activeStage = getBoundaryStageForYear(selectedYear);
  const activeStageIndex = HISTORICAL_BOUNDARY_STAGES.findIndex((s) => s.id === activeStage.id);
  const currentPop = getInterpolatedPopulation(selectedYear);
  const currentEpoch = getEpochForYear(selectedYear);
  const density = Math.round(currentPop / activeStage.areaKm2);

  const compareStage = getBoundaryStageForYear(compareYear);
  const comparePop = getInterpolatedPopulation(compareYear);
  const areaRatio = activeStage.areaKm2 / compareStage.areaKm2;
  const popRatio = currentPop / Math.max(1, comparePop);

  // Build interactive population SVG chart geometry (1222–2026)
  const chartGeom = useMemo(() => {
    const W = 540;
    const H = 176;
    const padL = 48;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const minY = 1222;
    const maxY = 2026;
    const maxPop = 150000;

    const xOf = (yr: number) => padL + ((yr - minY) / (maxY - minY)) * (W - padL - padR);
    const yOf = (pop: number) => H - padB - (pop / maxPop) * (H - padT - padB);

    const linePath = POPULATION_TIMELINE.map((pt, idx) => {
      const cmd = idx === 0 ? 'M' : 'L';
      return `${cmd} ${xOf(pt.year).toFixed(1)} ${yOf(pt.population).toFixed(1)}`;
    }).join(' ');

    const areaPath = `${linePath} L ${xOf(maxY).toFixed(1)} ${(H - padB).toFixed(1)} L ${xOf(minY).toFixed(1)} ${(H - padB).toFixed(1)} Z`;

    return {W, H, padL, padR, padT, padB, minY, maxY, xOf, yOf, linePath, areaPath};
  }, []);

  const handleChartClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * chartGeom.W;
    const clamped = Math.min(
      chartGeom.W - chartGeom.padR,
      Math.max(chartGeom.padL, relX)
    );
    const ratio =
      (clamped - chartGeom.padL) / (chartGeom.W - chartGeom.padL - chartGeom.padR);
    const yr = Math.round(chartGeom.minY + ratio * (chartGeom.maxY - chartGeom.minY));
    onYearChange(yr);
  };

  const visibleDistricts =
    zoomMode === 'medieval-walls'
      ? []
      : CITY_DISTRICT_LABELS.filter((d) => {
          const pt = projectPoint({lat: d.lat, lng: d.lng}, zoomMode);
          return pt.x >= 18 && pt.x <= SVG_W - 18 && pt.y >= 18 && pt.y <= SVG_H - 18;
        });

  const stagesLargestFirst = [...HISTORICAL_BOUNDARY_STAGES].reverse();
  const scaleConfig = BOUNDS_BY_MODE[zoomMode];

  // Key old-town reference anchors for the 1487 Medieval Walls zoom view
  const ratuszPt = projectPoint({lat: 51.93814, lng: 15.50516}, 'medieval-walls');
  const konkatedraPt = projectPoint({lat: 51.93887, lng: 15.50687}, 'medieval-walls');

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
      {/* Header strip */}
      <header className="flex flex-col gap-4 border-b border-[#DFD9CE] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5 max-w-2xl">
          <div className="font-mono text-xs tracking-wider text-[#7F1D2C]">
            ATLAS TERYTORIALNY I DEMOGRAFICZNY · 1222–2026
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917]">
            Granice miasta, mury obronne i ludność
          </h1>
          <p className="text-sm leading-relaxed text-[#6B655E]">
            Od dokładnego pierścienia średniowiecznych murów z 1487 r. (ok. 9 ha), przez granice sprzed połączenia (58,3 km²), po oficjalny obrys Wielkiej Zielonej Góry (278,3 km²).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex flex-wrap items-center rounded-md border border-[#DFD9CE] bg-[#F2EEE7] p-0.5 text-xs"
            role="group"
            aria-label="Skala schematu granic"
          >
            <button
              type="button"
              onClick={() => setZoomMode('full')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                zoomMode === 'full'
                  ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>278 km²</span>
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('historic-city')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                zoomMode === 'historic-city'
                  ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>1740–2014</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomMode('medieval-walls');
                if (selectedYear > 1739) onYearChange(1487);
              }}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                zoomMode === 'medieval-walls'
                  ? 'bg-[#7F1D2C] text-[#FBF9F5] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mury 1487</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onShowOnGoogleMap(selectedYear)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#7F1D2C] px-3.5 py-2 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#631521] whitespace-nowrap shrink-0"
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pokaż na mapie Google</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main 2-column workspace */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: True-scale projected SVG cartographic schematic */}
        <section
          aria-label="Schemat historycznych granic Zielonej Góry"
          className="lg:col-span-7 flex flex-col gap-3"
        >
          <div className="relative overflow-hidden rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]">
            {/* Top-left Year & Active Stage Badge */}
            <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-[300px] rounded-md border border-[#DFD9CE] bg-[#FBF9F5]/95 px-3.5 py-2.5 shadow-xs">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xl font-semibold text-[#7F1D2C] tabular-nums">
                  {selectedYear}
                </span>
                <span className="text-xs font-medium text-[#6B655E] truncate">
                  {currentEpoch.cityName}
                </span>
              </div>
              <div className="mt-0.5 font-serif text-sm font-semibold text-[#1C1917]">
                {activeStage.label}
              </div>
              <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[#6B655E] tabular-nums">
                <span>{formatAreaKm2(activeStage.areaKm2)} km²</span>
                <span aria-hidden="true">·</span>
                <span>~{formatPolishNumber(currentPop)} os.</span>
              </div>
              <div className="mt-1 text-[10px] text-[#1B4D3E] font-medium">
                {activeStage.precisionLabel}
              </div>
            </div>

            {/* Compass Rose top-right */}
            <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded border border-[#DFD9CE] bg-[#FBF9F5]/90 px-2.5 py-1 font-mono text-[10px] text-[#6B655E]">
              <Compass className="h-3.5 w-3.5 text-[#7F1D2C]" aria-hidden="true" />
              <span>N ↑</span>
            </div>

            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="block h-auto w-full"
              role="img"
              aria-label={`Obrys granic Zielonej Góry w roku ${selectedYear}: ${activeStage.label}`}
            >
              <defs>
                <pattern id="boundary-grid" width="34" height="34" patternUnits="userSpaceOnUse">
                  <path
                    d="M 34 0 L 0 0 0 34"
                    fill="none"
                    stroke="#DFD9CE"
                    strokeWidth="0.7"
                  />
                </pattern>
                <pattern
                  id="active-hatch"
                  width="8"
                  height="8"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="8"
                    stroke="#7F1D2C"
                    strokeWidth="1.2"
                    strokeOpacity="0.18"
                  />
                </pattern>
              </defs>

              <rect width={SVG_W} height={SVG_H} fill="url(#boundary-grid)" />

              {/* Złota Łącza historical stream course in medieval-walls zoom */}
              {zoomMode === 'medieval-walls' && (
                <g>
                  <path
                    d={polylineToSvgPath(ZLOTA_LACZA_OLD_COURSE, 'medieval-walls')}
                    fill="none"
                    stroke="#3B82A6"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.32"
                  />
                  <text
                    x={projectPoint({lat: 51.9399, lng: 15.5059}, 'medieval-walls').x + 12}
                    y={projectPoint({lat: 51.9399, lng: 15.5059}, 'medieval-walls').y}
                    fontSize="10"
                    fontStyle="italic"
                    fill="#2D6A8A"
                    className="font-serif"
                  >
                    potok Złota Łącza
                  </text>
                </g>
              )}

              {/* All nested real-proportion boundary polygons */}
              {stagesLargestFirst
                .filter((stage) =>
                  zoomMode === 'medieval-walls'
                    ? stage.id === 'mury-obronne' || stage.id === 'osada-lokacja'
                    : true
                )
                .map((stage) => {
                  const stageIdx = HISTORICAL_BOUNDARY_STAGES.findIndex((s) => s.id === stage.id);
                  const isActive = stage.id === activeStage.id;
                  const isPast = stageIdx < activeStageIndex;
                  const isFuture = stageIdx > activeStageIndex;
                  const pts = polygonToSvgPoints(stage.polygon, zoomMode);

                  return (
                    <g
                      key={stage.id}
                      onClick={() => onYearChange(stage.startYear)}
                      className="cursor-pointer"
                    >
                      <title>
                        {`${stage.startYear}–${stage.endYear}: ${stage.label} (${formatAreaKm2(stage.areaKm2)} km²)`}
                      </title>
                      <polygon
                        points={pts}
                        fill={
                          isActive
                            ? 'url(#active-hatch)'
                            : isPast
                              ? 'rgba(28, 25, 23, 0.045)'
                              : 'rgba(255, 255, 255, 0.28)'
                        }
                        stroke={
                          isActive
                            ? '#7F1D2C'
                            : isPast
                              ? '#6B655E'
                              : '#B9B1A4'
                        }
                        strokeWidth={
                          isActive
                            ? zoomMode === 'medieval-walls'
                              ? 3.8
                              : 2.5
                            : isPast
                              ? 1.2
                              : 1
                        }
                        strokeDasharray={isFuture ? '5 4' : isPast ? '3 3' : undefined}
                        className="transition-all duration-300"
                      />
                      {isActive && (
                        <polygon
                          points={pts}
                          fill="rgba(127, 29, 44, 0.13)"
                          stroke="none"
                          className="pointer-events-none transition-all duration-300"
                        />
                      )}
                    </g>
                  );
                })}

              {/* Medieval Walls Architectural Detail Layer (1487 zoom mode) */}
              {zoomMode === 'medieval-walls' && (
                <g className="pointer-events-none">
                  {/* Stary Rynek + Ratusz */}
                  <rect
                    x={ratuszPt.x - 16}
                    y={ratuszPt.y - 12}
                    width="32"
                    height="24"
                    rx="2"
                    fill="#7F1D2C"
                    fillOpacity="0.18"
                    stroke="#7F1D2C"
                    strokeWidth="1.2"
                  />
                  <text
                    x={ratuszPt.x}
                    y={ratuszPt.y + 24}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#1C1917"
                    className="font-serif"
                  >
                    Stary Rynek i Ratusz
                  </text>

                  {/* Konkatedra św. Jadwigi */}
                  <circle
                    cx={konkatedraPt.x}
                    cy={konkatedraPt.y}
                    r="6"
                    fill="#1B4D3E"
                    stroke="#FBF9F5"
                    strokeWidth="1.5"
                  />
                  <text
                    x={konkatedraPt.x}
                    y={konkatedraPt.y - 11}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill="#1B4D3E"
                    className="font-serif"
                  >
                    Konkatedra św. Jadwigi (1294)
                  </text>

                  {/* Exact 3 Gates + Surviving Wall Remnants */}
                  {MEDIEVAL_FORTIFICATION_POINTS.map((pt) => {
                    const pos = projectPoint({lat: pt.lat, lng: pt.lng}, 'medieval-walls');
                    const isGate = pt.kind !== 'mur';
                    const dy = pt.id === 'brama-nowa' ? 18 : pt.id === 'mur-kuria' ? -12 : -11;
                    return (
                      <g key={pt.id}>
                        <rect
                          x={pos.x - (isGate ? 5.5 : 4)}
                          y={pos.y - (isGate ? 5.5 : 4)}
                          width={isGate ? 11 : 8}
                          height={isGate ? 11 : 8}
                          rx={isGate ? 2 : 1}
                          fill={isGate ? '#7F1D2C' : '#1C1917'}
                          stroke="#FBF9F5"
                          strokeWidth="1.5"
                        />
                        <text
                          x={pos.x}
                          y={pos.y + dy}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill={isGate ? '#7F1D2C' : '#44403C'}
                          className="font-sans"
                        >
                          {pt.name}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}

              {/* District / Sołectwo markers */}
              {visibleDistricts.map((d) => {
                const pos = projectPoint({lat: d.lat, lng: d.lng}, zoomMode);
                const included = selectedYear >= d.addedYear;
                const isCore = d.id === 'centrum';
                return (
                  <g key={d.id} className="pointer-events-none">
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isCore ? 4.5 : included ? 3.2 : 2.3}
                      fill={isCore ? '#7F1D2C' : included ? '#1B4D3E' : '#FBF9F5'}
                      stroke={included ? '#FBF9F5' : '#8C8479'}
                      strokeWidth={1.3}
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 7}
                      textAnchor="middle"
                      className="font-sans"
                      fontSize={isCore ? 11 : 9.5}
                      fontWeight={isCore || included ? 600 : 400}
                      fill={isCore ? '#7F1D2C' : included ? '#1C1917' : '#8C8479'}
                      opacity={included ? 1 : 0.72}
                    >
                      {d.name}
                    </text>
                  </g>
                );
              })}

              {/* Cartographic Scale Bar bottom-right */}
              <g transform={`translate(${SVG_W - 150}, ${SVG_H - 28})`}>
                <rect
                  x="-10"
                  y="-14"
                  width="144"
                  height="28"
                  rx="4"
                  fill="#FBF9F5"
                  fillOpacity="0.92"
                  stroke="#DFD9CE"
                />
                <line x1="4" y1="2" x2="114" y2="2" stroke="#1C1917" strokeWidth="1.6" />
                <line x1="4" y1="-2" x2="4" y2="6" stroke="#1C1917" strokeWidth="1.4" />
                <line x1="59" y1="-1" x2="59" y2="5" stroke="#1C1917" strokeWidth="1.2" />
                <line x1="114" y1="-2" x2="114" y2="6" stroke="#1C1917" strokeWidth="1.4" />
                <text x="4" y="-4" fontSize="9" fill="#6B655E" fontFamily="IBM Plex Mono, monospace">
                  0
                </text>
                <text
                  x="59"
                  y="-4"
                  textAnchor="middle"
                  fontSize="9"
                  fill="#6B655E"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {scaleConfig.scaleMid}
                </text>
                <text
                  x="114"
                  y="-4"
                  textAnchor="end"
                  fontSize="9"
                  fill="#6B655E"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {scaleConfig.scaleMax}
                </text>
              </g>
            </svg>
          </div>

          {/* Schematic Legend & Precision Source Attribution */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B655E]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-4 rounded-xs border-2 border-[#7F1D2C] bg-[#7F1D2C]/20" />
                <span>Granice w {selectedYear} r.</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-4 rounded-xs border border-dashed border-[#8C8479]" />
                <span>Późniejsze poszerzenia</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#1B4D3E]" />
                <span>{zoomMode === 'medieval-walls' ? 'Bramy i relikty murów' : 'Dzielnice w mieście'}</span>
              </span>
            </div>
            <span className="text-[11px] italic">
              Mury 1487, granice 1961–2014 i 2015–2026: dokładne dane OSM / PRG · demografia: GUS
            </span>
          </div>
        </section>

        {/* Right: Population KPIs, Interactive Chart, Comparison & Stage List */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          {/* Clean Archival Metrics Strip */}
          <div className="grid grid-cols-3 divide-x divide-[#DFD9CE] rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/60">
            <div className="p-3.5">
              <div className="text-[11px] font-medium text-[#6B655E]">Liczba ludności</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#7F1D2C] tabular-nums">
                {formatPolishNumber(currentPop)}
              </div>
              <div className="mt-0.5 text-[11px] text-[#6B655E]">mieszkańców</div>
            </div>
            <div className="p-3.5">
              <div className="text-[11px] font-medium text-[#6B655E]">Powierzchnia</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#1C1917] tabular-nums">
                {formatAreaKm2(activeStage.areaKm2)} km²
              </div>
              <div className="mt-0.5 text-[11px] text-[#6B655E]">obrys etapu</div>
            </div>
            <div className="p-3.5">
              <div className="text-[11px] font-medium text-[#6B655E]">Gęstość</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#1B4D3E] tabular-nums">
                {formatPolishNumber(density)}
              </div>
              <div className="mt-0.5 text-[11px] text-[#6B655E]">os. / km²</div>
            </div>
          </div>

          {/* Interactive Population Curve (1222–2026) */}
          <div className="rounded-lg border border-[#DFD9CE] bg-[#FBF9F5] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#7F1D2C]" aria-hidden="true" />
                <h2 className="font-serif text-base font-semibold text-[#1C1917]">
                  Krzywa demograficzna (1222–2026)
                </h2>
              </div>
              <span className="text-[11px] text-[#6B655E]">Kliknij wykres, aby wybrać rok</span>
            </div>

            <svg
              viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
              onClick={handleChartClick}
              className="block h-auto w-full cursor-crosshair select-none"
              role="img"
              aria-label="Wykres liczby ludności Zielonej Góry w latach 1222–2026"
            >
              {[0, 50000, 100000, 140000].map((val) => {
                const y = chartGeom.yOf(val);
                return (
                  <g key={val}>
                    <line
                      x1={chartGeom.padL}
                      y1={y}
                      x2={chartGeom.W - chartGeom.padR}
                      y2={y}
                      stroke="#DFD9CE"
                      strokeDasharray={val === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={chartGeom.padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="9.5"
                      fill="#6B655E"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val === 0 ? '0' : `${Math.round(val / 1000)} tys.`}
                    </text>
                  </g>
                );
              })}

              {[1323, 1600, 1818, 1900, 1945, 1980, 2015].map((yr) => (
                <text
                  key={yr}
                  x={chartGeom.xOf(yr)}
                  y={chartGeom.H - 8}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#6B655E"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {yr}
                </text>
              ))}

              <path d={chartGeom.areaPath} fill="rgba(127, 29, 44, 0.10)" />
              <path
                d={chartGeom.linePath}
                fill="none"
                stroke="#7F1D2C"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {POPULATION_TIMELINE.filter((p) => p.note).map((p) => (
                <circle
                  key={p.year}
                  cx={chartGeom.xOf(p.year)}
                  cy={chartGeom.yOf(p.population)}
                  r={2.5}
                  fill="#FBF9F5"
                  stroke="#7F1D2C"
                  strokeWidth={1.3}
                />
              ))}

              <line
                x1={chartGeom.xOf(selectedYear)}
                y1={chartGeom.padT}
                x2={chartGeom.xOf(selectedYear)}
                y2={chartGeom.H - chartGeom.padB}
                stroke="#1B4D3E"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <circle
                cx={chartGeom.xOf(selectedYear)}
                cy={chartGeom.yOf(currentPop)}
                r={5}
                fill="#7F1D2C"
                stroke="#FBF9F5"
                strokeWidth={2}
              />
            </svg>

            <p className="text-xs leading-relaxed text-[#6B655E]">
              <strong className="font-medium text-[#1C1917]">{activeStage.areaNote}.</strong>{' '}
              {activeStage.description}
            </p>
          </div>

          {/* Quick Year-to-Year Scale Comparator */}
          <div className="rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/50 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#1C1917]">
                Porównaj {selectedYear} r. z rokiem:
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {[1487, 1818, 1900, 1950, 2014, 2015].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setCompareYear(yr)}
                    className={`rounded px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors ${
                      compareYear === yr
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'bg-[#FBF9F5] text-[#6B655E] border border-[#DFD9CE] hover:border-[#7F1D2C]'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <span className="text-[#6B655E]">Skala obszaru: </span>
                <strong className="font-mono text-[#1C1917] tabular-nums">
                  {areaRatio >= 1
                    ? `${areaRatio.toFixed(areaRatio >= 10 ? 0 : 1)}× większe`
                    : `${(1 / areaRatio).toFixed(1)}× mniejsze`}
                </strong>
              </div>
              <div>
                <span className="text-[#6B655E]">Skala ludności: </span>
                <strong className="font-mono text-[#7F1D2C] tabular-nums">
                  {popRatio >= 1
                    ? `${popRatio.toFixed(popRatio >= 10 ? 0 : 1)}× więcej`
                    : `${(1 / popRatio).toFixed(1)}× mniej`}
                </strong>
              </div>
            </div>
          </div>

          {/* Clickable Territorial Stage Directory */}
          <div className="space-y-2">
            <h3 className="font-serif text-base font-semibold text-[#1C1917]">
              Etapy poszerzania granic miasta
            </h3>
            <ol className="divide-y divide-[#DFD9CE] border-y border-[#DFD9CE]">
              {HISTORICAL_BOUNDARY_STAGES.map((stage) => {
                const isActive = stage.id === activeStage.id;
                return (
                  <li key={stage.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onYearChange(stage.startYear);
                        if (stage.id === 'mury-obronne' || stage.id === 'osada-lokacja') {
                          setZoomMode('medieval-walls');
                        } else if (stage.id === 'wielka-zielona-gora') {
                          setZoomMode('full');
                        } else {
                          setZoomMode('historic-city');
                        }
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-2.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-[#7F1D2C]/8 text-[#1C1917]'
                          : 'hover:bg-[#F2EEE7]/70 text-[#6B655E]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isActive ? 'font-semibold text-[#7F1D2C]' : 'text-[#6B655E]'
                            }`}
                          >
                            {stage.startYear}–{stage.endYear}
                          </span>
                          <span
                            className={`text-xs sm:text-sm truncate ${
                              isActive ? 'font-semibold text-[#1C1917]' : 'font-medium text-[#1C1917]/85'
                            }`}
                          >
                            {stage.shortLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#6B655E] truncate">
                          {stage.keyExpansion}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#1C1917] tabular-nums shrink-0">
                        {formatAreaKm2(stage.areaKm2)} km²
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
