import React, {useRef, useState, useCallback, useEffect, useMemo} from 'react';
import {
  MoveHorizontal,
  ImageOff,
  Upload,
  ExternalLink,
  X,
  Camera,
  Columns2,
  LayoutGrid,
  SlidersHorizontal,
  Plus,
} from 'lucide-react';
import type {HistoricalLandmark, VerifiedPhoto} from '../data/zielonaGoraHistory';

interface BeforeAfterSliderProps {
  landmark: HistoricalLandmark;
  compact?: boolean;
}

type ViewMode = 'curtain' | 'timeline' | 'scrub';

interface PhotoItem extends VerifiedPhoto {
  id: string;
  isCustom?: boolean;
}

function resolveAssetUrl(assetPath: string): string {
  if (!assetPath.startsWith('/')) return assetPath;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}${assetPath}`;
}

export function BeforeAfterSlider({landmark, compact = false}: BeforeAfterSliderProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('curtain');
  const [position, setPosition] = useState(50);
  const [scrubValue, setScrubValue] = useState(0);
  const [leftIdx, setLeftIdx] = useState(0);
  const [rightIdx, setRightIdx] = useState(1);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [customScans, setCustomScans] = useState<PhotoItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);
  const customUrlsRef = useRef<string[]>([]);

  const allPhotos = useMemo<PhotoItem[]>(() => {
    const verified: PhotoItem[] = landmark.visual.photos.map((p, i) => ({
      ...p,
      src: resolveAssetUrl(p.src),
      id: `v-${i}-${p.src}`,
    }));
    // Place user scans at the start so older archival scans naturally pair as "Wcześniej"
    return [...customScans, ...verified];
  }, [landmark.visual.photos, customScans]);

  // Reset states when switching landmarks
  useEffect(() => {
    setFailedSrcs({});
    setViewMode('curtain');
    setPosition(50);
    setScrubValue(0);
    setLeftIdx(0);
    setRightIdx(Math.max(0, landmark.visual.photos.length - 1));
    for (const url of customUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    customUrlsRef.current = [];
    setCustomScans([]);
  }, [landmark.id, landmark.visual.photos.length]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      for (const url of customUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // Clamp indices safely whenever photo count changes
  const safeLeftIdx = Math.min(leftIdx, Math.max(0, allPhotos.length - 1));
  const safeRightIdx = Math.min(rightIdx, Math.max(0, allPhotos.length - 1));

  const leftPhoto = allPhotos[safeLeftIdx];
  const rightPhoto = allPhotos[safeRightIdx];
  const hasMultiple = allPhotos.length >= 2;
  const hasThreeOrMore = allPhotos.length >= 3;

  const markFailed = (src: string) => {
    setFailedSrcs((prev) => ({...prev, [src]: true}));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const added: PhotoItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      customUrlsRef.current.push(url);
      const baseName = file.name.replace(/\.[^.]+$/, '');
      added.push({
        id: `custom-${Date.now()}-${i}`,
        src: url,
        shortTabLabel: baseName.slice(0, 14) || 'Własny skan',
        yearLabel: `Własny skan · ${baseName.slice(0, 22)}`,
        caption: `Lokalny skan archiwalny użytkownika (${file.name}) — przetwarzany wyłącznie w przeglądarce.`,
        author: 'Własny plik lokalny',
        license: 'Tylko w przeglądarce',
        sourceUrl: '',
        isCustom: true,
      });
    }
    setCustomScans((prev) => [...added, ...prev]);
    setLeftIdx(0);
    setRightIdx(allPhotos.length + added.length - 1);
    setPosition(50);
    e.target.value = '';
  };

  const removeCustomScan = (id: string, src: string) => {
    URL.revokeObjectURL(src);
    customUrlsRef.current = customUrlsRef.current.filter((u) => u !== src);
    setCustomScans((prev) => prev.filter((item) => item.id !== id));
    setLeftIdx(0);
    setRightIdx(Math.max(0, allPhotos.length - 2));
  };

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, Math.round(pct))));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  };

  const {archiveSearchUrl, zbcArchiveUrl, archiveNote} = landmark.visual;

  // Multi-stop scrub math (maps 0..(N-1)*100 to base photo + next photo opacity)
  const maxScrub = Math.max(1, (allPhotos.length - 1) * 100);
  const clampedScrub = Math.min(maxScrub, Math.max(0, scrubValue));
  const scrubSegIdx = Math.min(Math.floor(clampedScrub / 100), Math.max(0, allPhotos.length - 2));
  const scrubFraction =
    allPhotos.length >= 2 ? (clampedScrub - scrubSegIdx * 100) / 100 : 0;
  const scrubBasePhoto = allPhotos[scrubSegIdx];
  const scrubNextPhoto = allPhotos[Math.min(scrubSegIdx + 1, allPhotos.length - 1)];

  return (
    <div className="space-y-2.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
        aria-label={`Dodaj własne zdjęcia archiwalne dla: ${landmark.namePl}`}
      />

      {/* Mode Switcher Bar (Full View, when 2+ photos exist) */}
      {!compact && hasMultiple && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B655E] tabular-nums">
            {allPhotos.length}{' '}
            {allPhotos.length === 2
              ? 'zweryfikowane kadry'
              : allPhotos.length <= 4
                ? 'zweryfikowane kadry'
                : 'zweryfikowanych kadrów'}
          </span>

          <div
            className="inline-flex items-center rounded-md border border-[#DFD9CE] bg-[#F2EEE7] p-0.5"
            role="group"
            aria-label="Tryb przeglądania zdjęć historycznych"
          >
            <button
              type="button"
              onClick={() => setViewMode('curtain')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'curtain'
                  ? 'bg-[#7F1D2C] text-[#FBF9F5] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              <Columns2 className="h-3 w-3" aria-hidden="true" />
              <span>Kurtyna</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'timeline'
                  ? 'bg-[#7F1D2C] text-[#FBF9F5] shadow-xs'
                  : 'text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              <LayoutGrid className="h-3 w-3" aria-hidden="true" />
              <span>Oś ({allPhotos.length})</span>
            </button>

            {hasThreeOrMore && (
              <button
                type="button"
                onClick={() => setViewMode('scrub')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'scrub'
                    ? 'bg-[#7F1D2C] text-[#FBF9F5] shadow-xs'
                    : 'text-[#6B655E] hover:text-[#1C1917]'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>Przejście</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIEW 1: CURTAIN SLIDER (Default & Compact) */}
      {(compact || viewMode === 'curtain' || !hasMultiple) && (
        <>
          {hasMultiple && leftPhoto && rightPhoto ? (
            <div
              ref={containerRef}
              role="slider"
              tabIndex={0}
              aria-label={`Porównanie autentycznych fotografii dla: ${landmark.namePl}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={position}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onKeyDown={handleKeyDown}
              className={`relative w-full select-none overflow-hidden border border-[#DFD9CE] bg-[#EBE6DF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7F1D2C] cursor-ew-resize touch-none ${
                compact ? 'aspect-[4/3] rounded-md' : 'aspect-[4/3] rounded-lg'
              }`}
            >
              {/* Right / Base Layer (B) */}
              <div className="absolute inset-0">
                {!failedSrcs[rightPhoto.src] ? (
                  <img
                    src={rightPhoto.src}
                    alt={rightPhoto.caption}
                    onError={() => markFailed(rightPhoto.src)}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F2EEE7] p-6 text-center text-[#6B655E]">
                    <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
                    <span className="font-serif text-sm text-[#1C1917]">{landmark.namePl}</span>
                  </div>
                )}
              </div>

              {/* Left / Clipped Layer (A) */}
              <div
                className="absolute inset-0"
                style={{clipPath: `inset(0 ${100 - position}% 0 0)`}}
              >
                {!failedSrcs[leftPhoto.src] ? (
                  <img
                    src={leftPhoto.src}
                    alt={leftPhoto.caption}
                    onError={() => markFailed(leftPhoto.src)}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#ECE3D3] p-6 text-center text-[#5C4B3B]">
                    <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
                    <span className="font-serif text-sm italic">{landmark.nameHistoric}</span>
                  </div>
                )}
              </div>

              {/* Multi-photo count badge on compact cards */}
              {compact && hasThreeOrMore && (
                <div className="pointer-events-none absolute right-2.5 top-2.5 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-xs">
                  {allPhotos.length} kadry
                </div>
              )}

              {/* Measured Bottom Contrast Scrim & Real Year Labels */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3.5 pb-2.5 pt-8 text-xs text-white">
                <span
                  className="font-mono tracking-tight transition-opacity duration-150 truncate"
                  style={{opacity: position > 14 ? 1 : 0.35}}
                >
                  {leftPhoto.yearLabel}
                </span>
                <span
                  className="font-mono tracking-tight transition-opacity duration-150 truncate"
                  style={{opacity: position < 86 ? 1 : 0.35}}
                >
                  {rightPhoto.yearLabel}
                </span>
              </div>

              {/* Curtain Divider Line & Handle */}
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FBF9F5] shadow-[0_0_8px_rgba(0,0,0,0.45)]"
                style={{left: `${position}%`, transform: 'translateX(-50%)'}}
              >
                <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#DFD9CE] bg-[#FBF9F5] text-[#7F1D2C] shadow-md">
                  <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </div>
          ) : leftPhoto ? (
            /* Single Verified Real Photograph — NO faked filter, NO AI generation */
            <div
              className={`relative w-full overflow-hidden border border-[#DFD9CE] bg-[#EBE6DF] ${
                compact ? 'aspect-[4/3] rounded-md' : 'aspect-[4/3] rounded-lg'
              }`}
            >
              {!failedSrcs[leftPhoto.src] ? (
                <img
                  src={leftPhoto.src}
                  alt={leftPhoto.caption}
                  onError={() => markFailed(leftPhoto.src)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F2EEE7] p-6 text-center text-[#6B655E]">
                  <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
                  <span className="font-serif text-sm text-[#1C1917]">{landmark.namePl}</span>
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-3.5 pb-2.5 pt-8 text-xs text-white">
                <span className="font-mono tracking-tight">{leftPhoto.yearLabel}</span>
                <span className="font-mono text-[11px] text-white/85">1 zweryfikowane zdjęcie</span>
              </div>
            </div>
          ) : null}

          {/* Compact Multi-Era Strip (when 3+ photos exist on gallery card) */}
          {compact && hasThreeOrMore && (
            <div className="flex items-center gap-1 overflow-x-auto pt-0.5">
              {allPhotos.map((photo, idx) => {
                const isLeft = idx === safeLeftIdx;
                const isRight = idx === safeRightIdx;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      if (idx === safeRightIdx) {
                        setLeftIdx(Math.max(0, idx - 1));
                      } else if (idx < safeRightIdx) {
                        setLeftIdx(idx);
                      } else {
                        setRightIdx(idx);
                      }
                    }}
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors whitespace-nowrap shrink-0 ${
                      isLeft
                        ? 'border-[#7F1D2C] bg-[#7F1D2C] text-[#FBF9F5]'
                        : isRight
                          ? 'border-[#1B4D3E] bg-[#1B4D3E] text-[#FBF9F5]'
                          : 'border-[#DFD9CE] bg-[#F2EEE7] text-[#6B655E] hover:border-[#7F1D2C] hover:text-[#1C1917]'
                    }`}
                    title={`Ustaw kadr ${photo.yearLabel} w porównaniu`}
                  >
                    {photo.shortTabLabel}
                  </button>
                );
              })}
            </div>
          )}

          {/* Full View Filmstrip Picker for ANY 2 Eras (when 3+ photos exist) */}
          {!compact && hasThreeOrMore && (
            <div className="space-y-1.5 rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/70 p-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B655E]">
                <span>
                  Oś fotografii — kliknij <strong className="text-[#7F1D2C]">A</strong> (lewy) lub{' '}
                  <strong className="text-[#1B4D3E]">B</strong> (prawy), by zestawić dowolne lata:
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {allPhotos.map((photo, idx) => {
                  const isA = idx === safeLeftIdx;
                  const isB = idx === safeRightIdx;
                  return (
                    <div
                      key={photo.id}
                      className={`group relative overflow-hidden rounded-md border bg-[#FBF9F5] transition-colors ${
                        isA
                          ? 'border-[#7F1D2C] ring-1 ring-[#7F1D2C]'
                          : isB
                            ? 'border-[#1B4D3E] ring-1 ring-[#1B4D3E]'
                            : 'border-[#DFD9CE] hover:border-[#6B655E]'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF]">
                        <img
                          src={photo.src}
                          alt={photo.shortTabLabel}
                          className="h-full w-full object-cover"
                        />
                        {photo.isCustom && (
                          <button
                            type="button"
                            onClick={() => removeCustomScan(photo.id, photo.src)}
                            aria-label="Usuń własny skan"
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded bg-black/70 text-white hover:bg-[#7F1D2C]"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <div className="p-1.5 space-y-1">
                        <div className="font-mono text-[10px] font-semibold text-[#1C1917] truncate">
                          {photo.shortTabLabel}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setLeftIdx(idx);
                              if (idx === safeRightIdx) {
                                setRightIdx(idx === allPhotos.length - 1 ? 0 : idx + 1);
                              }
                            }}
                            className={`flex-1 rounded py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                              isA
                                ? 'bg-[#7F1D2C] text-[#FBF9F5]'
                                : 'bg-[#F2EEE7] text-[#6B655E] hover:bg-[#7F1D2C]/15 hover:text-[#7F1D2C]'
                            }`}
                          >
                            A
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRightIdx(idx);
                              if (idx === safeLeftIdx) {
                                setLeftIdx(idx === 0 ? allPhotos.length - 1 : idx - 1);
                              }
                            }}
                            className={`flex-1 rounded py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                              isB
                                ? 'bg-[#1B4D3E] text-[#FBF9F5]'
                                : 'bg-[#F2EEE7] text-[#6B655E] hover:bg-[#1B4D3E]/15 hover:text-[#1B4D3E]'
                            }`}
                          >
                            B
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* VIEW 2: ALL PHOTOS CHRONOLOGICAL TIMELINE STORYBOARD */}
      {!compact && viewMode === 'timeline' && hasMultiple && (
        <div className="space-y-3">
          <div
            className={`grid gap-3 ${
              allPhotos.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {allPhotos.map((photo, idx) => (
              <figure
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-lg border border-[#DFD9CE] bg-[#FBF9F5]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF]">
                  {!failedSrcs[photo.src] ? (
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      onError={() => markFailed(photo.src)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#F2EEE7] text-[#6B655E]">
                      <ImageOff className="h-5 w-5 opacity-60" aria-hidden="true" />
                    </div>
                  )}
                  <div className="pointer-events-none absolute left-2 top-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {String(idx + 1).padStart(2, '0')} · {photo.shortTabLabel}
                  </div>
                  {photo.isCustom && (
                    <button
                      type="button"
                      onClick={() => removeCustomScan(photo.id, photo.src)}
                      aria-label="Usuń własny skan"
                      className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded bg-black/70 text-white hover:bg-[#7F1D2C]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <figcaption className="flex flex-1 flex-col justify-between gap-2 p-2.5 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-mono text-[11px] font-semibold text-[#7F1D2C]">
                      {photo.yearLabel}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#1C1917]/85">{photo.caption}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-[#DFD9CE]/70 pt-1.5 text-[10px] text-[#6B655E]">
                    <span className="truncate">{photo.author}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setLeftIdx(idx);
                        setRightIdx(idx === allPhotos.length - 1 ? 0 : allPhotos.length - 1);
                        setViewMode('curtain');
                      }}
                      className="font-medium text-[#7F1D2C] hover:underline whitespace-nowrap shrink-0"
                    >
                      Porównaj →
                    </button>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 3: MULTI-STOP CHRONOLOGICAL TIME SCRUBBER (3+ photos) */}
      {!compact && viewMode === 'scrub' && hasThreeOrMore && scrubBasePhoto && scrubNextPhoto && (
        <div className="space-y-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#DFD9CE] bg-[#EBE6DF]">
            <img
              src={scrubBasePhoto.src}
              alt={scrubBasePhoto.caption}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {scrubBasePhoto.id !== scrubNextPhoto.id && (
              <img
                src={scrubNextPhoto.src}
                alt={scrubNextPhoto.caption}
                style={{opacity: scrubFraction}}
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-75"
              />
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3.5 pb-2.5 pt-8 text-xs text-white">
              <span className="font-mono tracking-tight">
                {scrubFraction < 0.5 ? scrubBasePhoto.yearLabel : scrubNextPhoto.yearLabel}
              </span>
              <span className="font-mono text-[11px] text-white/85">
                Kadr {Math.round(clampedScrub / 100) + 1} z {allPhotos.length}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/80 p-3 space-y-2">
            <input
              type="range"
              min={0}
              max={maxScrub}
              step={1}
              value={clampedScrub}
              onChange={(e) => setScrubValue(Number(e.target.value))}
              aria-label={`Suwak przejścia przez ${allPhotos.length} okresów fotograficznych`}
              className="w-full accent-[#7F1D2C] cursor-pointer"
            />
            <div className="flex items-center justify-between gap-1">
              {allPhotos.map((photo, idx) => {
                const stopVal = idx * 100;
                const active = Math.abs(clampedScrub - stopVal) < 50;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setScrubValue(stopVal)}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#7F1D2C] text-[#FBF9F5] font-semibold'
                        : 'text-[#6B655E] hover:bg-[#DFD9CE]/60 hover:text-[#1C1917]'
                    }`}
                  >
                    {photo.shortTabLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Controls & Transparent Documentary Attribution */}
      {!compact && (
        <div className="space-y-2.5 pt-0.5">
          {hasMultiple && viewMode === 'curtain' ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-serif text-xs italic text-[#6B655E]">
                Autentyczne fotografie — przeciągnij kurtynę, aby porównać.
              </p>
              <div
                className="inline-flex items-center rounded-md border border-[#DFD9CE] bg-[#F2EEE7] p-0.5 text-xs"
                role="group"
                aria-label="Szybkie ustawienie porównania"
              >
                <button
                  type="button"
                  onClick={() => setPosition(100)}
                  className={`rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    position >= 90
                      ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                      : 'text-[#6B655E] hover:text-[#1C1917]'
                  }`}
                >
                  Kadr A
                </button>
                <button
                  type="button"
                  onClick={() => setPosition(50)}
                  className={`rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    position > 10 && position < 90
                      ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                      : 'text-[#6B655E] hover:text-[#1C1917]'
                  }`}
                >
                  50 / 50
                </button>
                <button
                  type="button"
                  onClick={() => setPosition(0)}
                  className={`rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    position <= 10
                      ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                      : 'text-[#6B655E] hover:text-[#1C1917]'
                  }`}
                >
                  Kadr B
                </button>
              </div>
            </div>
          ) : !hasMultiple ? (
            <div className="rounded-md border border-dashed border-[#C9C1B4] bg-[#F2EEE7]/70 p-3 space-y-2">
              <p className="text-xs leading-relaxed text-[#6B655E]">
                <strong className="font-medium text-[#1C1917]">Tylko zweryfikowane fotografie:</strong>{' '}
                {archiveNote ??
                  'Brak wolnodostępnego starszego zdjęcia w Wikimedia Commons — aplikacja nie generuje fałszywych fotografii historycznych.'}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#7F1D2C] hover:text-[#7F1D2C]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dodaj własne skany do osi</span>
                </button>
                <a
                  href={archiveSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#7F1D2C] underline underline-offset-4 hover:text-[#631521]"
                >
                  <span>Fotopolska</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                {zbcArchiveUrl && (
                  <a
                    href={zbcArchiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4D3E] underline underline-offset-4 hover:text-[#143B2F]"
                  >
                    <span>ZBC (Biblioteka Cyfrowa)</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ) : null}

          {/* Real Documentary Source Attribution + Multi-Scan Upload & Deeper Archives */}
          <div className="flex flex-col gap-1.5 border-t border-[#DFD9CE]/80 pt-2 text-[11px] text-[#6B655E]">
            {(viewMode === 'curtain' && hasMultiple
              ? [leftPhoto, rightPhoto].filter((p): p is PhotoItem => Boolean(p))
              : allPhotos
            ).map((photo, idx) => (
              <div key={`${photo.id}-${idx}`} className="flex items-start gap-1.5">
                <Camera
                  className={`mt-0.5 h-3 w-3 shrink-0 ${
                    idx === 0 ? 'text-[#7F1D2C]' : 'text-[#1B4D3E]'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  <span className="font-mono text-[#1C1917]">{photo.yearLabel}:</span>{' '}
                  {photo.author} ({photo.license})
                  {photo.sourceUrl && (
                    <>
                      {' · '}
                      <a
                        href={photo.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 hover:text-[#7F1D2C]"
                      >
                        Wikimedia Commons
                      </a>
                    </>
                  )}
                </span>
              </div>
            ))}

            {hasMultiple && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1C1917] hover:text-[#7F1D2C] transition-colors"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>Dodaj własne skany</span>
                </button>
                <span aria-hidden="true">·</span>
                <a
                  href={archiveSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] hover:text-[#7F1D2C] underline underline-offset-2"
                >
                  <span>Fotopolska</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
                {zbcArchiveUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={zbcArchiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] hover:text-[#1B4D3E] underline underline-offset-2"
                    >
                      <span>ZBC</span>
                      <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
