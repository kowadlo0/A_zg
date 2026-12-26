import React, {useState} from 'react';
import {Search, Bookmark, BookmarkCheck, ArrowUpRight, X} from 'lucide-react';
import {
  CATEGORY_LABELS,
  HISTORICAL_LANDMARKS,
  type HistoricalLandmark,
  type LandmarkCategory,
} from '../data/zielonaGoraHistory';
import {BeforeAfterSlider} from './BeforeAfterSlider';
import {LandmarkDetailCard} from './LandmarkDetailCard';
import type {ResolvedPlaceInfo} from './HistoricalMapView';

interface ThenNowGalleryProps {
  selectedYear: number;
  visitedIds: string[];
  resolvedPlaces: Record<string, ResolvedPlaceInfo>;
  onToggleVisited: (id: string) => void;
  onJumpToYear: (year: number) => void;
  onOpenOnMap: (landmarkId: string, year?: number) => void;
}

export function ThenNowGallery({
  selectedYear,
  visitedIds,
  resolvedPlaces,
  onToggleVisited,
  onJumpToYear,
  onOpenOnMap,
}: ThenNowGalleryProps) {
  const [category, setCategory] = useState<LandmarkCategory | 'all'>('all');
  const [onlyVisited, setOnlyVisited] = useState(false);
  const [query, setQuery] = useState('');
  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = HISTORICAL_LANDMARKS.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (onlyVisited && !visitedIds.includes(item.id)) return false;
    if (normalizedQuery) {
      const hay = `${item.namePl} ${item.nameHistoric} ${item.shortSubtitle} ${item.storyThen} ${item.storyNow}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const activeLandmark: HistoricalLandmark | undefined = activeModalId
    ? HISTORICAL_LANDMARKS.find((l) => l.id === activeModalId)
    : undefined;

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 lg:py-10">
      {/* Editorial Exhibition Header */}
      <header className="flex flex-col gap-6 border-b border-[#DFD9CE] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <div className="text-xs font-mono tracking-wider text-[#7F1D2C]">
            KATALOG PORÓWNAWCZY · {HISTORICAL_LANDMARKS.length} MIEJSC · 1294–2026
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
            Karty „Kiedyś i dziś”
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#6B655E]">
            Przeciągnij kurtynę na kadrze lub przełączaj kolejne lata na osi fotografii, aby zestawić historyczny Grünberg ze współczesną Zieloną Górą. Otwórz pełną kartę, by zobaczyć wszystkie zdjęcia na jednej osi lub płynne przejście przez epoki.
          </p>
        </div>

        {/* Search & Visited Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B655E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj miejsca lub nazwy..."
              aria-label="Szukaj karty miejsca"
              className="h-10 w-full rounded-md border border-[#DFD9CE] bg-[#FBF9F5] pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#6B655E] focus:border-[#7F1D2C] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyVisited((v) => !v)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              onlyVisited
                ? 'border-[#1B4D3E] bg-[#1B4D3E] text-[#FBF9F5]'
                : 'border-[#DFD9CE] bg-[#F2EEE7] text-[#1C1917] hover:border-[#6B655E]'
            }`}
          >
            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zapisane ({visitedIds.length})</span>
          </button>
        </div>
      </header>

      {/* Interactive Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F2EEE7] p-1 border border-[#DFD9CE]"
          role="group"
          aria-label="Filtruj karty według kategorii"
        >
          {(['all', 'winiarstwo', 'architektura', 'przemysl', 'kultura'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="text-xs text-[#6B655E] tabular-nums">
          Wyświetlono {filtered.length} z {HISTORICAL_LANDMARKS.length} kart
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/50 py-16 text-center">
          <p className="font-serif text-lg text-[#1C1917]">Brak kart spełniających wybrane kryteria</p>
          <p className="text-sm text-[#6B655E]">
            Zmień kategorię lub wyczyść filtr wyszukiwania, aby zobaczyć pełny katalog.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setOnlyVisited(false);
              setQuery('');
            }}
            className="mt-1 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#7F1D2C]"
          >
            Wyczyść filtry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((landmark) => {
            const isVisited = visitedIds.includes(landmark.id);
            return (
              <article
                key={landmark.id}
                className="flex flex-col justify-between gap-4 border-b border-[#DFD9CE] pb-6"
              >
                <div className="space-y-4">
                  {/* Live interactive Before/After Slider */}
                  <BeforeAfterSlider landmark={landmark} compact />

                  {/* Unboxed quiet metadata line */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B655E]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[#7F1D2C] shrink-0">{landmark.catalogCode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{CATEGORY_LABELS[landmark.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums shrink-0">{landmark.yearBuilt}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleVisited(landmark.id)}
                        aria-label={isVisited ? 'Usuń z zapisanych' : 'Zapisz na spacer'}
                        className="p-1 text-[#6B655E] hover:text-[#1B4D3E] transition-colors shrink-0"
                      >
                        {isVisited ? (
                          <BookmarkCheck className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                      {landmark.namePl}
                    </h2>
                    <p className="font-serif text-sm italic text-[#6B655E]">
                      {landmark.nameHistoric}
                    </p>
                    <p className="text-sm leading-relaxed text-[#1C1917]/85">
                      {landmark.shortSubtitle}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveModalId(landmark.id)}
                    className="text-xs font-semibold text-[#7F1D2C] underline underline-offset-4 hover:text-[#631521] whitespace-nowrap shrink-0"
                  >
                    Otwórz pełną kartę
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenOnMap(landmark.id, landmark.yearBuilt)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1C1917] hover:text-[#7F1D2C] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Pokaż na mapie</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Curatorial Detail Modal */}
      {activeLandmark && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Szczegóły karty: ${activeLandmark.namePl}`}
          onClick={() => setActiveModalId(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#DFD9CE] bg-[#FBF9F5] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModalId(null)}
              aria-label="Zamknij kartę"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD9CE] bg-[#F2EEE7] text-[#1C1917] hover:border-[#7F1D2C]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="pr-8">
              <LandmarkDetailCard
                landmark={activeLandmark}
                selectedYear={selectedYear}
                resolvedAddress={resolvedPlaces[activeLandmark.id]?.formattedAddress}
                isVisited={visitedIds.includes(activeLandmark.id)}
                onToggleVisited={onToggleVisited}
                onJumpToYear={(year) => {
                  onJumpToYear(year);
                  setActiveModalId(null);
                  onOpenOnMap(activeLandmark.id, year);
                }}
                onShowOnMap={(id) => {
                  setActiveModalId(null);
                  onOpenOnMap(id);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
