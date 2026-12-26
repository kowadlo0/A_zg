import React from 'react';
import {ArrowUpRight} from 'lucide-react';
import {
  HISTORICAL_EPOCHS,
  HISTORICAL_LANDMARKS,
} from '../data/zielonaGoraHistory';

interface EpochsViewProps {
  selectedYear: number;
  onJumpToEpochOnMap: (year: number, landmarkId?: string) => void;
}

export function EpochsView({selectedYear, onJumpToEpochOnMap}: EpochsViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-8 sm:px-8 lg:py-10">
      <header className="max-w-2xl space-y-2.5 border-b border-[#DFD9CE] pb-8">
        <div className="text-xs font-mono tracking-wider text-[#7F1D2C]">
          KRONIKA ROZWOJU · 1222–2026
        </div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
          Oś epok Zielonej Góry
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#6B655E]">
          Dziesięć przełomowych etapów — od średniowiecznej osady winiarskiej w dolinie Złotej Łączy po wielkie połączenie miasta z gminą w 2015 roku.
        </p>
      </header>

      <ol className="divide-y divide-[#DFD9CE]">
        {HISTORICAL_EPOCHS.map((epoch, index) => {
          const isActive = selectedYear >= epoch.year && selectedYear <= epoch.endYear;
          const bornInEpoch = HISTORICAL_LANDMARKS.filter(
            (l) => l.yearBuilt >= epoch.year && l.yearBuilt <= epoch.endYear
          );
          const chapterNum = String(index + 1).padStart(2, '0');

          return (
            <li
              key={epoch.id}
              className={`grid grid-cols-1 gap-6 py-8 md:grid-cols-12 ${
                isActive ? 'bg-[#F2EEE7]/60 -mx-4 px-4 rounded-lg' : ''
              }`}
            >
              {/* Left Column: Chronological index & range */}
              <div className="md:col-span-3 space-y-1.5">
                <div className="font-mono text-xs text-[#6B655E] tabular-nums">
                  {chapterNum} · {epoch.year}–{epoch.endYear}
                </div>
                <div className="font-mono text-2xl font-semibold text-[#7F1D2C] tabular-nums">
                  {epoch.year}
                </div>
                <div className="text-xs font-medium text-[#1C1917]">{epoch.cityName}</div>
              </div>

              {/* Center Column: Editorial prose */}
              <div className="md:col-span-6 space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {epoch.label}
                </h2>
                <p className="text-sm leading-relaxed text-[#1C1917]/90 max-w-prose">
                  {epoch.summary}
                </p>
                <div className="space-y-1 pt-1 text-xs text-[#6B655E]">
                  <div>
                    <span className="font-medium text-[#1C1917]">Zasięg terytorialny: </span>
                    {epoch.territoryNote}
                  </div>
                  <div>
                    <span className="font-medium text-[#1C1917]">Warto wiedzieć: </span>
                    {epoch.keyFact}
                  </div>
                </div>
              </div>

              {/* Right Column: Action & landmarks born in this era */}
              <div className="flex flex-col justify-between gap-4 md:col-span-3 md:items-end">
                <button
                  type="button"
                  onClick={() => onJumpToEpochOnMap(epoch.year, bornInEpoch[0]?.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#7F1D2C] hover:text-[#7F1D2C] whitespace-nowrap shrink-0 self-start md:self-end"
                >
                  <span>Zobacz {epoch.year} r. na mapie</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {bornInEpoch.length > 0 && (
                  <div className="space-y-1 md:text-right">
                    <div className="text-[11px] font-mono text-[#6B655E]">
                      OBIEKTY POWSTAŁE W TEJ EPOCE
                    </div>
                    <div className="flex flex-col gap-1">
                      {bornInEpoch.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => onJumpToEpochOnMap(l.yearBuilt, l.id)}
                          className="text-xs font-medium text-[#1B4D3E] underline underline-offset-4 hover:text-[#7F1D2C] md:text-right"
                        >
                          {l.namePl} ({l.yearBuilt})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
