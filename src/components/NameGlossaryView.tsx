import React, {useState} from 'react';
import {Search, ArrowRight, ArrowUpRight} from 'lucide-react';
import {PLACE_NAME_GLOSSARY, type PlaceNameEntry} from '../data/zielonaGoraHistory';

interface NameGlossaryViewProps {
  onOpenLandmarkOnMap: (landmarkId: string) => void;
}

const KIND_LABELS: Record<PlaceNameEntry['kind'] | 'all', string> = {
  all: 'Wszystkie',
  'plac-zabytek': 'Place i zabytki',
  ulica: 'Ulice',
  'przemysl-kultura': 'Przemysł i kultura',
};

export function NameGlossaryView({onOpenLandmarkOnMap}: NameGlossaryViewProps) {
  const [kind, setKind] = useState<PlaceNameEntry['kind'] | 'all'>('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const entries = PLACE_NAME_GLOSSARY.filter((entry) => {
    if (kind !== 'all' && entry.kind !== kind) return false;
    if (q) {
      const hay = `${entry.historicName} ${entry.polishName} ${entry.note}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-8 lg:py-10">
      <header className="flex flex-col gap-6 border-b border-[#DFD9CE] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <div className="text-xs font-mono tracking-wider text-[#7F1D2C]">
            TOPONIMIA HISTORYCZNA · GRÜNBERG IN SCHLESIEN → ZIELONA GÓRA
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
            Słownik dawnych i współczesnych nazw
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#6B655E]">
            Przełom 1945 roku zmienił szyldy i plany miasta, lecz średniowieczna siatka ulic oraz większość budynków przetrwała. Zestawienie ułatwia czytanie starych pocztówek i map.
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B655E]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Wpisz nazwę (np. Ring, Tkacka)..."
            aria-label="Szukaj nazwy historycznej lub współczesnej"
            className="h-10 w-full rounded-md border border-[#DFD9CE] bg-[#FBF9F5] pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#6B655E] focus:border-[#7F1D2C] focus:outline-none"
          />
        </div>
      </header>

      {/* Kind Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#DFD9CE] bg-[#F2EEE7] p-1"
          role="group"
          aria-label="Filtruj rodzaje nazw"
        >
          {(['all', 'plac-zabytek', 'ulica', 'przemysl-kultura'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                kind === k
                  ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              {KIND_LABELS[k]}
            </button>
          ))}
        </div>
        <div className="text-xs text-[#6B655E] tabular-nums">
          {entries.length} haseł w zestawieniu
        </div>
      </div>

      {/* Archival Ledger Table */}
      {entries.length === 0 ? (
        <div className="rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/50 py-14 text-center">
          <p className="font-serif text-lg text-[#1C1917]">Nie znaleziono pasujących nazw</p>
          <button
            type="button"
            onClick={() => {
              setKind('all');
              setSearch('');
            }}
            className="mt-3 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#7F1D2C]"
          >
            Pokaż cały słownik
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#DFD9CE] border-y border-[#DFD9CE]">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-start md:gap-6"
            >
              <div className="md:col-span-4 space-y-1">
                <div className="text-xs font-mono text-[#6B655E]">
                  {KIND_LABELS[entry.kind]} · zmiana {entry.changeYear}
                </div>
                <div className="flex flex-wrap items-center gap-2 font-serif text-lg text-[#1C1917]">
                  <span className="italic text-[#6B655E]">{entry.historicName}</span>
                  <ArrowRight className="h-4 w-4 text-[#7F1D2C] shrink-0" aria-hidden="true" />
                  <span className="font-semibold">{entry.polishName}</span>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1C1917]/85 md:col-span-6">
                {entry.note}
              </p>

              <div className="flex md:col-span-2 md:justify-end">
                {entry.linkedLandmarkId ? (
                  <button
                    type="button"
                    onClick={() => onOpenLandmarkOnMap(entry.linkedLandmarkId!)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D2C] hover:text-[#631521] whitespace-nowrap shrink-0"
                  >
                    <span>Pokaż na mapie</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="text-xs text-[#6B655E]">Trakt historyczny</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
