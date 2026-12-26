import React from 'react';
import {Bookmark, BookmarkCheck, MapPin, Clock, ArrowUpRight} from 'lucide-react';
import {
  CATEGORY_LABELS,
  getLandmarkDisplayName,
  type HistoricalLandmark,
} from '../data/zielonaGoraHistory';
import {BeforeAfterSlider} from './BeforeAfterSlider';

interface LandmarkDetailCardProps {
  landmark: HistoricalLandmark;
  selectedYear: number;
  resolvedAddress?: string;
  isVisited: boolean;
  onToggleVisited: (id: string) => void;
  onJumpToYear: (year: number) => void;
  onShowOnMap?: (id: string) => void;
}

export function LandmarkDetailCard({
  landmark,
  selectedYear,
  resolvedAddress,
  isVisited,
  onToggleVisited,
  onJumpToYear,
  onShowOnMap,
}: LandmarkDetailCardProps) {
  const existsInYear = selectedYear >= landmark.yearBuilt;
  const periodName = getLandmarkDisplayName(landmark, selectedYear);

  return (
    <article className="flex flex-col gap-6">
      {/* Accession metadata & title */}
      <header className="space-y-2 border-b border-[#DFD9CE] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B655E]">
            <span className="font-mono tracking-wider text-[#7F1D2C]">{landmark.catalogCode}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[landmark.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">od {landmark.yearBuilt} r.</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleVisited(landmark.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isVisited
                ? 'border-[#1B4D3E]/30 bg-[#1B4D3E]/10 text-[#1B4D3E]'
                : 'border-[#DFD9CE] bg-[#F2EEE7] text-[#1C1917] hover:border-[#6B655E]'
            }`}
          >
            {isVisited ? (
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isVisited ? 'Odwiedzone' : 'Zapisz na spacer'}</span>
          </button>
        </div>

        <h2 className="font-serif text-2xl font-semibold leading-tight text-[#1C1917]">
          {landmark.namePl}
        </h2>
        <p className="text-sm text-[#6B655E]">
          Historycznie: <span className="font-serif italic text-[#1C1917]">{landmark.nameHistoric}</span>
        </p>

        {/* Contextual status for current timeline year */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <span className={existsInYear ? 'text-[#1B4D3E] font-medium' : 'text-[#7F1D2C] font-medium'}>
            {existsInYear
              ? `W ${selectedYear} r. funkcjonuje jako: ${periodName}`
              : `W ${selectedYear} r. obiekt jeszcze nie istniał (powstanie za ${landmark.yearBuilt - selectedYear} lat)`}
          </span>
          {!existsInYear && (
            <button
              type="button"
              onClick={() => onJumpToYear(landmark.yearBuilt)}
              className="font-medium text-[#7F1D2C] underline underline-offset-4 hover:text-[#631521] whitespace-nowrap shrink-0"
            >
              Przejdź do {landmark.yearBuilt} r.
            </button>
          )}
        </div>

        {resolvedAddress && (
          <div className="flex items-center gap-1.5 pt-1 text-xs text-[#6B655E]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6B655E]" aria-hidden="true" />
            <span className="truncate">{resolvedAddress}</span>
          </div>
        )}
      </header>

      {/* Interactive Before & After Visual Comparison */}
      <BeforeAfterSlider landmark={landmark} />

      {/* Structured "Kiedyś" vs "Dziś" narrative */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-y border-[#DFD9CE] py-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#6B655E]">
            <span>KIEDYŚ · GRÜNBERG</span>
            <span>{landmark.yearBuilt}–1945</span>
          </div>
          <p className="text-sm leading-relaxed text-[#1C1917]/90">{landmark.storyThen}</p>
        </div>

        <div className="space-y-2 sm:border-l sm:border-[#DFD9CE] sm:pl-5">
          <div className="flex items-center justify-between text-xs font-mono text-[#1B4D3E]">
            <span>DZIŚ · ZIELONA GÓRA</span>
            <span>WSPÓŁCZEŚNIE</span>
          </div>
          <p className="text-sm leading-relaxed text-[#1C1917]/90">{landmark.storyNow}</p>
        </div>
      </div>

      {/* Museum Accession Metadata Definition List */}
      <dl className="divide-y divide-[#DFD9CE] text-sm">
        <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
          <dt className="text-xs font-medium text-[#6B655E]">Dawna funkcja</dt>
          <dd className="text-[#1C1917] sm:col-span-2">{landmark.formerRole}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
          <dt className="text-xs font-medium text-[#6B655E]">Obecna funkcja</dt>
          <dd className="text-[#1C1917] sm:col-span-2">{landmark.currentRole}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
          <dt className="text-xs font-medium text-[#6B655E]">Co przetrwało</dt>
          <dd className="text-[#1C1917] sm:col-span-2">{landmark.whatSurvived}</dd>
        </div>
      </dl>

      {/* Building's own interactive timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-semibold text-[#1C1917]">
            Oś przemian obiektu
          </h3>
          <span className="text-xs text-[#6B655E]">Kliknij rok, aby przesunąć mapę</span>
        </div>

        <ol className="divide-y divide-[#DFD9CE] border-y border-[#DFD9CE]">
          {landmark.milestones.map((m) => {
            const isCurrentOrPast = selectedYear >= m.year;
            return (
              <li key={m.year}>
                <button
                  type="button"
                  onClick={() => onJumpToYear(m.year)}
                  className="group flex w-full items-start gap-4 py-3 text-left transition-colors hover:bg-[#F2EEE7]/70 px-2 -mx-2 rounded"
                >
                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      isCurrentOrPast ? 'text-[#7F1D2C]' : 'text-[#6B655E]'
                    }`}
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {m.year}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-sm font-medium text-[#1C1917] group-hover:text-[#7F1D2C] transition-colors">
                      {m.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[#6B655E]">{m.description}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {onShowOnMap && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onShowOnMap(landmark.id)}
            className="inline-flex items-center gap-2 rounded-md bg-[#7F1D2C] px-4 py-2 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#631521] whitespace-nowrap shrink-0"
          >
            <span>Pokaż na mapie czasu</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </article>
  );
}
