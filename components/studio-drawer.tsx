'use client';

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useCelebration } from '@/components/celebration-provider';
import { MemoryPhoto } from '@/components/memory-photo';
import { createDefaultState, LIMITS } from '@/lib/defaults';
import { buildShareUrl } from '@/lib/state-codec';
import type { CelebrationState } from '@/lib/types';

const fieldClass =
  'touch-target w-full rounded-xl border border-liquidGold/30 bg-obsidian/90 px-4 py-2.5 text-pearl outline-none focus:border-liquidGold';
const labelClass = 'mb-1.5 block text-xs uppercase tracking-wider text-liquidGold';

function parseReasons(text: string): string[] {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, LIMITS.reasonCount);
  return lines.length > 0 ? lines : createDefaultState().reasons;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Unreadable file')));
    reader.onerror = () => reject(reader.error ?? new Error('Unreadable file'));
    reader.readAsDataURL(file);
  });
}

/** Shrinks a chosen photo so it stays small enough to travel inside a share link. */
async function compressPhoto(file: File): Promise<string> {
  const source = await readFileAsDataUrl(file);
  const image = new Image();
  image.src = source;
  await image.decode();

  const maxDim = 256;
  const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.72);
}

export function StudioDrawer({ onClose }: { onClose: () => void }) {
  const { state, applyState, resetState, fx, audio, toast } = useCelebration();
  const [draft, setDraft] = useState<CelebrationState>(() => ({
    ...state,
    stars: state.stars.map((star) => ({ ...star })),
  }));
  const [reasonsText, setReasonsText] = useState(() => state.reasons.join('\n'));
  const closeRef = useRef<HTMLButtonElement>(null);
  const shareRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const shareUrl = useMemo(() => buildShareUrl({ ...draft, reasons: parseReasons(reasonsText) }), [draft, reasonsText]);

  const setField = <K extends keyof CelebrationState>(key: K, value: CelebrationState[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const setStar = (index: number, field: 'title' | 'prose', value: string) =>
    setDraft((current) => ({
      ...current,
      stars: current.stars.map((star, i) => (i === index ? { ...star, [field]: value } : star)),
    }));

  const handlePhotoFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setField('photoUrl', await compressPhoto(file));
      toast('Portrait loaded! Tap Save & Apply ✨');
    } catch {
      toast('That photo could not be read. Try another image.');
    }
  };

  const handleSave = () => {
    applyState({ ...draft, reasons: parseReasons(reasonsText) });
    fx.firework(0.5, 0.3, 46);
    audio.playChimeCascade();
    toast(`Personalized for ${draft.recipient.trim() || 'your star'}! Ready to celebrate ✦`);
    onClose();
  };

  const handleRestore = () => {
    const defaults = createDefaultState();
    resetState();
    setDraft(defaults);
    setReasonsText(defaults.reasons.join('\n'));
    toast('Default celebration content restored.');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast('Personalized keepsake link copied! 📋');
    } catch {
      shareRef.current?.select();
      toast('Press and hold the link to copy it.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/85 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studioTitle"
        className="couture-glass sheet-in max-h-[88dvh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-t-3xl border-t border-liquidGold/45 p-5 shadow-2xl sm:rounded-3xl sm:border sm:p-8"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto h-1.5 w-12 rounded-full bg-liquidGold/30 sm:hidden" />

        <div className="flex items-center justify-between border-b border-liquidGold/20 pb-3.5">
          <div>
            <h3 id="studioTitle" className="font-cinzel text-lg font-bold text-liquidGold sm:text-2xl">
              Personalize &amp; Share Studio
            </h3>
            <p className="mt-0.5 text-xs text-pearl/65">Customize names, locket photo, letter and the 7 star memories.</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close studio"
            className="touch-target flex cursor-pointer items-center justify-center rounded-full text-pearl/75 transition hover:bg-white/10 hover:text-white"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="editRecipient" className={labelClass}>
                Birthday person&apos;s name
              </label>
              <input
                id="editRecipient"
                type="text"
                maxLength={LIMITS.name}
                value={draft.recipient}
                onChange={(event) => setField('recipient', event.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="editSender" className={labelClass}>
                Your signature
              </label>
              <input
                id="editSender"
                type="text"
                maxLength={LIMITS.name}
                value={draft.sender}
                onChange={(event) => setField('sender', event.target.value)}
                className={fieldClass}
              />
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-liquidGold/20 bg-obsidian/65 p-4">
            <label htmlFor="editPhoto" className={`${labelClass} mb-0`}>
              Keepsake locket photo (link or upload)
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="editPhoto"
                type="text"
                inputMode="url"
                placeholder="Paste image link (https://...)"
                value={draft.photoUrl.startsWith('data:') ? '' : draft.photoUrl}
                onChange={(event) => setField('photoUrl', event.target.value.trim())}
                className={`${fieldClass} flex-1`}
              />
              <div className="flex gap-2">
                <label className="touch-target flex flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-liquidGold/40 bg-liquidGold/15 px-4 py-2 text-xs font-medium text-liquidGold transition hover:bg-liquidGold/25 sm:flex-initial">
                  Upload Photo
                  <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoFile} />
                </label>
                <button
                  type="button"
                  onClick={() => setField('photoUrl', '')}
                  className="touch-target cursor-pointer rounded-xl bg-white/5 px-3.5 py-2 text-xs text-pearl/65 transition hover:text-roseChampagne"
                >
                  Clear
                </button>
              </div>
            </div>
            {draft.photoUrl && (
              <div className="flex items-center gap-3 text-xs text-pearl/65">
                <span className="relative block h-12 w-12 overflow-hidden rounded-full border border-liquidGold/40">
                  <MemoryPhoto src={draft.photoUrl} alt="Photo preview" sizes="48px" fallback={null} />
                </span>
                <span>{draft.photoUrl.startsWith('data:') ? 'Photo loaded from your device' : 'Photo from link'}</span>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="editLetter" className={labelClass}>
              Wax-sealed parchment letter
            </label>
            <textarea
              id="editLetter"
              rows={5}
              maxLength={LIMITS.letter}
              value={draft.letter}
              onChange={(event) => setField('letter', event.target.value)}
              className={`${fieldClass} px-4 py-3 leading-relaxed`}
            />
          </div>

          <div>
            <label htmlFor="editReasons" className={labelClass}>
              Why they are special (one per line, up to {LIMITS.reasonCount})
            </label>
            <textarea
              id="editReasons"
              rows={6}
              value={reasonsText}
              onChange={(event) => setReasonsText(event.target.value)}
              className={`${fieldClass} px-4 py-3 leading-relaxed`}
            />
          </div>

          <fieldset className="space-y-2.5">
            <legend className={labelClass}>7 constellation memory stars</legend>
            {draft.stars.map((star, index) => (
              <div key={index} className="space-y-2 rounded-xl border border-liquidGold/20 bg-obsidian/70 p-3">
                <div className="flex items-center gap-2">
                  <span className="w-12 shrink-0 font-cinzel text-xs text-liquidGold">Star {index + 1}</span>
                  <input
                    type="text"
                    aria-label={`Star ${index + 1} title`}
                    maxLength={LIMITS.starTitle}
                    value={star.title}
                    onChange={(event) => setStar(index, 'title', event.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-liquidGold/25 bg-obsidian px-3 py-1.5 text-pearl outline-none focus:border-liquidGold"
                  />
                </div>
                <input
                  type="text"
                  aria-label={`Star ${index + 1} message`}
                  maxLength={LIMITS.starProse}
                  value={star.prose}
                  onChange={(event) => setStar(index, 'prose', event.target.value)}
                  className="w-full rounded-lg border border-liquidGold/20 bg-obsidian px-3 py-1.5 text-pearl/85 outline-none focus:border-liquidGold"
                />
              </div>
            ))}
          </fieldset>

          <div className="space-y-2.5 rounded-2xl border border-roseChampagne/35 bg-velvetCard/90 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="shareUrl" className="font-cinzel text-xs uppercase tracking-wider text-roseChampagne">
                Shareable keepsake link
              </label>
              <span className="text-[11px] text-pearl/55">#data=...</span>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="shareUrl"
                ref={shareRef}
                type="text"
                readOnly
                value={shareUrl}
                className="touch-target min-w-0 flex-1 select-all rounded-xl border border-liquidGold/25 bg-obsidian px-3.5 py-2 font-mono text-liquidGold/90 outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="btn-gold-luxury touch-target cursor-pointer whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-semibold"
              >
                Copy Link 📋
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-pearl/55">
              Host this site online first, then share the link. Whoever opens it sees the gift only, with no editing buttons.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-liquidGold/20 pt-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleRestore}
            className="touch-target cursor-pointer text-center text-xs text-pearl/55 underline underline-offset-4 transition hover:text-roseChampagne"
          >
            Restore Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn-gold-luxury touch-target cursor-pointer rounded-full px-6 py-3 text-sm font-semibold"
          >
            Save &amp; Apply ✨
          </button>
        </div>
      </div>
    </div>
  );
}
