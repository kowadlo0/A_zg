import React from 'react';
import {Play, Pause, ChevronLeft, ChevronRight} from 'lucide-react';
import {
  HISTORICAL_EPOCHS,
  HISTORICAL_LANDMARKS,
  getEpochForYear,
} from '../data/zielonaGoraHistory';
import {
  getBoundaryStageForYear,
  getInterpolatedPopulation,
  formatPolishNumber,
  formatAreaKm2,
} from '../data/zielonaGoraBoundaries';

interface TimelineBarProps {
  selectedYear: number;
  isPlaying: boolean;
  onYearChange: (year: number) => void;
  onTogglePlay: () => void;
}

const MIN_YEAR = 1222;
const MAX_YEAR = 2026;

const QUICK_TICKS = [1222, 1323, 1487, 1740, 1818, 1871, 1931, 1945, 1973, 2015, 2026];

export function TimelineBar({
  selectedYear,
  isPlaying,
  onYearChange,
  onTogglePlay,
}: TimelineBarProps) {
  const epoch = getEpochForYear(selectedYear);
  const boundaryStage = getBoundaryStageForYear(selectedYear);
  const population = getInterpolatedPopulation(selectedYear);
  const existingCount = HISTORICAL_LANDMARKS.filter((l) => l.yearBuilt <= selectedYear).length;

  const currentEpochIdx = HISTORICAL_EPOCHS.findIndex((e) => e.id === epoch.id);

  const handlePrevEpoch = () => {
    const prevIdx = Math.max(0, currentEpochIdx - 1);
    onYearChange(HISTORICAL_EPOCHS[prevIdx].year);
  };

  const handleNextEpoch = () => {
    const nextIdx = Math.min(HISTORICAL_EPOCHS.length - 1, currentEpochIdx + 1);
    onYearChange(HISTORICAL_EPOCHS[nextIdx].year);
  };

  return (
    <section
      aria-label="Oś czasu historii Zielonej Góry"
      className="border-t border-[#DFD9CE] bg-[#FBF9F5] px-4 py-3.5 sm:px-6"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3">
        {/* Top Row: Year, Period City Name, Population & Area, Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
            <span className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[#7F1D2C] tabular-nums">
              {selectedYear}
            </span>
            <span className="font-serif text-base sm:text-lg font-semibold text-[#1C1917] truncate">
              {epoch.label}
            </span>
            <span className="hidden md:inline font-mono text-xs text-[#6B655E] tabular-nums">
              ~{formatPolishNumber(population)} os. · {formatAreaKm2(boundaryStage.areaKm2)} km² · {existingCount}/{HISTORICAL_LANDMARKS.length} obiektów
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrevEpoch}
              disabled={currentEpochIdx <= 0}
              aria-label="Poprzednia epoka"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD9CE] bg-[#F2EEE7] text-[#1C1917] transition-colors hover:border-[#6B655E] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#7F1D2C] px-3.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#631521] whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pauza</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Odtwórz</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNextEpoch}
              disabled={currentEpochIdx >= HISTORICAL_EPOCHS.length - 1}
              aria-label="Następna epoka"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD9CE] bg-[#F2EEE7] text-[#1C1917] transition-colors hover:border-[#6B655E] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Continuous Date Slider */}
        <div className="space-y-1.5">
          <input
            type="range"
            min={MIN_YEAR}
            max={MAX_YEAR}
            step={1}
            value={selectedYear}
            onChange={(e) => onYearChange(Number(e.target.value))}
            aria-label="Wybierz rok na osi historii Zielonej Góry"
            className="chronicle-slider w-full"
          />

          {/* Clickable Milestone Year Ticks */}
          <div className="flex items-center justify-between gap-1 overflow-x-auto pb-0.5">
            {QUICK_TICKS.map((tick) => {
              const isNear = Math.abs(selectedYear - tick) <= 4;
              return (
                <button
                  key={tick}
                  type="button"
                  onClick={() => onYearChange(tick)}
                  className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded transition-colors whitespace-nowrap shrink-0 ${
                    isNear
                      ? 'bg-[#7F1D2C]/12 font-semibold text-[#7F1D2C]'
                      : 'text-[#6B655E] hover:text-[#1C1917] hover:bg-[#EBE6DF]'
                  }`}
                >
                  {tick}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contextual Era Note */}
        <p className="hidden sm:block text-xs leading-relaxed text-[#6B655E] truncate">
          <span className="font-medium text-[#1C1917]">{epoch.territoryNote}</span>
          {' — '}
          {epoch.summary}
        </p>
      </div>
    </section>
  );
}
